import "server-only";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { ErroNegocio } from "@/lib/result";
import type { Contexto } from "@/lib/scope";
import { PAINEIS } from "@/lib/paineis";
import { registrarHistorico } from "@/modules/historico/historico.service";
import { notificar } from "@/modules/notificacoes/notificacoes.service";
import { recalcularScore } from "@/modules/leads/leads.service";
import { sortearCorretorNaTransacao } from "@/modules/distribuicao/distribuicao.service";
import { extrairLeadDoPayload } from "./webhooks.parser";

const webhookSchema = z.object({
  nome: z.string().trim().min(2, "Informe o nome do webhook."),
  origem: z.string().trim().min(2, "Informe a origem dos leads (ex.: Site, Meta Ads, Portal)."),
  empreendimentoId: z.preprocess((v) => (v === "" || v === undefined ? null : v), z.string().nullable()),
});

export async function listarWebhooks(ctx: Contexto) {
  if (ctx.perfil !== "GESTOR") throw new ErroNegocio("Somente o gestor gerencia webhooks.");
  const [webhooks, logs] = await Promise.all([
    prisma.webhookEntrada.findMany({
      where: { empresaId: ctx.empresaId },
      include: { empreendimento: { select: { id: true, nome: true } } },
      orderBy: [{ ativo: "desc" }, { criadoEm: "desc" }],
    }),
    prisma.webhookLog.findMany({
      where: { empresaId: ctx.empresaId },
      include: { webhook: { select: { nome: true, origem: true } } },
      orderBy: { criadoEm: "desc" },
      take: 25,
    }),
  ]);
  return { webhooks, logs };
}

export async function criarWebhook(ctx: Contexto, dados: unknown) {
  if (ctx.perfil !== "GESTOR") throw new ErroNegocio("Somente o gestor cria webhooks.");
  const d = webhookSchema.parse(dados);
  if (d.empreendimentoId) {
    const emp = await prisma.empreendimento.findFirst({ where: { id: d.empreendimentoId, empresaId: ctx.empresaId } });
    if (!emp) throw new ErroNegocio("Empreendimento inválido.");
  }
  const token = randomBytes(20).toString("hex");
  return prisma.$transaction(async (tx) => {
    const w = await tx.webhookEntrada.create({
      data: {
        empresaId: ctx.empresaId,
        nome: d.nome,
        origem: d.origem,
        empreendimentoId: d.empreendimentoId ?? null,
        token,
      },
    });
    await registrarHistorico(tx, ctx, "WebhookEntrada", w.id, "criado", null, w.nome);
    return w;
  });
}

export async function alternarWebhook(ctx: Contexto, id: string, ativo: boolean) {
  if (ctx.perfil !== "GESTOR") throw new ErroNegocio("Somente o gestor altera webhooks.");
  const atual = await prisma.webhookEntrada.findFirst({ where: { id, empresaId: ctx.empresaId } });
  if (!atual) throw new ErroNegocio("Webhook não encontrado.");
  await prisma.$transaction(async (tx) => {
    await tx.webhookEntrada.update({ where: { id }, data: { ativo } });
    await registrarHistorico(tx, ctx, "WebhookEntrada", id, "ativo", String(atual.ativo), String(ativo));
  });
}

export async function excluirWebhook(ctx: Contexto, id: string) {
  if (ctx.perfil !== "GESTOR") throw new ErroNegocio("Somente o gestor exclui webhooks.");
  const atual = await prisma.webhookEntrada.findFirst({ where: { id, empresaId: ctx.empresaId } });
  if (!atual) throw new ErroNegocio("Webhook não encontrado.");
  await prisma.$transaction(async (tx) => {
    await tx.webhookEntrada.delete({ where: { id } });
    await registrarHistorico(tx, ctx, "WebhookEntrada", id, "excluído", atual.nome, null);
  });
}

/** Processa um POST recebido em /api/webhooks/leads/[token]. */
export async function processarWebhookLead(token: string, payload: unknown) {
  const webhook = await prisma.webhookEntrada.findUnique({
    where: { token },
    include: { empresa: { select: { ativa: true } } },
  });
  if (!webhook || !webhook.ativo || !webhook.empresa.ativa) {
    return { ok: false as const, status: 404, erro: "Webhook não encontrado ou inativo." };
  }

  const parsed = extrairLeadDoPayload(payload);
  const jsonPayload = (payload && typeof payload === "object" ? payload : { bruto: String(payload) }) as Prisma.InputJsonValue;

  if (!parsed.ok) {
    await prisma.webhookLog.create({
      data: {
        empresaId: webhook.empresaId,
        webhookId: webhook.id,
        status: "ERRO",
        mensagem: parsed.erro,
        payload: jsonPayload,
      },
    });
    return { ok: false as const, status: 400, erro: parsed.erro };
  }

  const primeiraSituacao = await prisma.workflowSituacao.findFirst({
    where: { empresaId: webhook.empresaId, processo: "LEAD", ativa: true },
    orderBy: { ordem: "asc" },
  });
  if (!primeiraSituacao) {
    return { ok: false as const, status: 422, erro: "Workflow de leads não configurado na empresa." };
  }

  const d = parsed.data;
  const resultado = await prisma.$transaction(async (tx) => {
    const ou: Prisma.PessoaWhereInput[] = [{ telefone: d.telefone }];
    if (d.cpf) ou.push({ cpf: d.cpf });
    if (d.email) ou.push({ email: { equals: d.email, mode: "insensitive" } });

    let pessoa = await tx.pessoa.findFirst({
      where: { empresaId: webhook.empresaId, OR: ou },
      orderBy: { criadoEm: "asc" },
    });
    if (!pessoa) {
      pessoa = await tx.pessoa.create({
        data: {
          empresaId: webhook.empresaId,
          nome: d.nome,
          telefone: d.telefone,
          email: d.email,
          cpf: d.cpf,
        },
      });
    }

    const sorteio = await sortearCorretorNaTransacao(tx, webhook.empresaId, {
      empreendimentoId: webhook.empreendimentoId,
      origem: webhook.origem,
    });

    const lead = await tx.lead.create({
      data: {
        empresaId: webhook.empresaId,
        pessoaId: pessoa.id,
        empreendimentoId: webhook.empreendimentoId,
        corretorId: sorteio?.corretorId ?? null,
        imobiliariaId: sorteio?.imobiliariaId ?? null,
        situacaoId: primeiraSituacao.id,
        origem: webhook.origem,
        midia: d.midia,
        vencimentoEm: primeiraSituacao.prazoHoras ? new Date(Date.now() + primeiraSituacao.prazoHoras * 3_600_000) : null,
      },
    });

    if (d.mensagem && sorteio) {
      await tx.interacao.create({
        data: {
          empresaId: webhook.empresaId,
          leadId: lead.id,
          tipo: "ANOTACAO",
          texto: `[Webhook ${webhook.nome}] ${d.mensagem}`,
          usuarioId: sorteio.corretorId,
        },
      });
    }

    await recalcularScore(tx, lead.id);

    await tx.webhookEntrada.update({
      where: { id: webhook.id },
      data: { recebidos: { increment: 1 }, ultimoRecebidoEm: new Date() },
    });

    await tx.webhookLog.create({
      data: {
        empresaId: webhook.empresaId,
        webhookId: webhook.id,
        status: "SUCESSO",
        leadId: lead.id,
        mensagem: sorteio ? `Atribuído a ${sorteio.corretorNome} (${sorteio.filaNome})` : "Criado sem fila ativa",
        payload: jsonPayload,
      },
    });

    if (sorteio) {
      await notificar(tx, {
        empresaId: webhook.empresaId,
        usuarioId: sorteio.corretorId,
        titulo: `Novo lead via ${webhook.origem}`,
        texto: `${pessoa.nome} chegou pelo webhook "${webhook.nome}".`,
        link: `${PAINEIS.CORRETOR.rota}/leads/${lead.id}`,
      });
    }

    return { leadId: lead.id, corretor: sorteio?.corretorNome ?? null };
  });

  return { ok: true as const, status: 201, ...resultado };
}
