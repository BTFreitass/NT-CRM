import "server-only";
import type { Processo } from "@/generated/prisma/enums";
import { prisma, type Tx } from "@/lib/prisma";
import { ErroNegocio } from "@/lib/result";
import { escopoLead, type Contexto } from "@/lib/scope";
import { PAINEIS } from "@/lib/paineis";
import { registrarDiferencas, registrarHistorico } from "@/modules/historico/historico.service";
import { notificar } from "@/modules/notificacoes/notificacoes.service";
import { camposFaltando, mensagemCamposFaltando } from "./workflow.campos";
import { podeConfigurarWorkflow } from "./workflow.policy";
import { situacaoSchema, type SituacaoInput } from "./workflow.schema";

export async function listarSituacoes(ctx: Contexto, processo: Processo, incluirInativas = false) {
  return prisma.workflowSituacao.findMany({
    where: { empresaId: ctx.empresaId, processo, ...(incluirInativas ? {} : { ativa: true }) },
    orderBy: { ordem: "asc" },
  });
}

/** Situações com a quantidade de registros (para a tela de configuração). */
export async function listarSituacoesComUso(ctx: Contexto, processo: Processo) {
  const situacoes = await prisma.workflowSituacao.findMany({
    where: { empresaId: ctx.empresaId, processo },
    orderBy: { ordem: "asc" },
    include: { _count: { select: { leads: true } } },
  });
  return situacoes.map(({ _count, ...s }) => ({ ...s, emUso: _count.leads }));
}

function exigirGestor(ctx: Contexto) {
  if (!podeConfigurarWorkflow(ctx)) throw new ErroNegocio("Somente o gestor pode configurar o workflow.");
}

export async function criarSituacao(ctx: Contexto, dados: SituacaoInput) {
  exigirGestor(ctx);
  const d = situacaoSchema.parse(dados);
  const ultima = await prisma.workflowSituacao.findFirst({
    where: { empresaId: ctx.empresaId, processo: d.processo },
    orderBy: { ordem: "desc" },
  });
  return prisma.$transaction(async (tx) => {
    const s = await tx.workflowSituacao.create({
      data: { ...d, prazoHoras: d.prazoHoras ?? null, empresaId: ctx.empresaId, ordem: (ultima?.ordem ?? -1) + 1 },
    });
    await registrarHistorico(tx, ctx, "WorkflowSituacao", s.id, "criada", null, s.nome);
    return s;
  });
}

export async function atualizarSituacao(ctx: Contexto, id: string, dados: SituacaoInput) {
  exigirGestor(ctx);
  const d = situacaoSchema.parse(dados);
  const atual = await prisma.workflowSituacao.findFirst({ where: { id, empresaId: ctx.empresaId } });
  if (!atual) throw new ErroNegocio("Situação não encontrada.");
  return prisma.$transaction(async (tx) => {
    const novo = {
      nome: d.nome,
      cor: d.cor,
      prazoHoras: d.prazoHoras ?? null,
      finaliza: d.finaliza,
      cancela: d.cancela,
      camposObrigatorios: d.camposObrigatorios,
    };
    await tx.workflowSituacao.update({ where: { id }, data: novo });
    await registrarDiferencas(
      tx,
      ctx,
      "WorkflowSituacao",
      id,
      { ...atual, camposObrigatorios: atual.camposObrigatorios.join(",") },
      { ...novo, camposObrigatorios: novo.camposObrigatorios.join(",") },
    );
  });
}

/** Grava a nova ordem (lista de ids na ordem desejada). */
export async function reordenarSituacoes(ctx: Contexto, processo: Processo, ids: string[]) {
  exigirGestor(ctx);
  const existentes = await prisma.workflowSituacao.findMany({ where: { empresaId: ctx.empresaId, processo }, select: { id: true } });
  const validos = new Set(existentes.map((s) => s.id));
  if (ids.length !== validos.size || ids.some((id) => !validos.has(id))) throw new ErroNegocio("Lista de situações inválida.");
  await prisma.$transaction(ids.map((id, ordem) => prisma.workflowSituacao.update({ where: { id }, data: { ordem } })));
}

export async function excluirSituacao(ctx: Contexto, id: string) {
  exigirGestor(ctx);
  const s = await prisma.workflowSituacao.findFirst({
    where: { id, empresaId: ctx.empresaId },
    include: { _count: { select: { leads: true } } },
  });
  if (!s) throw new ErroNegocio("Situação não encontrada.");
  if (s._count.leads > 0) {
    throw new ErroNegocio(`Não dá para excluir "${s.nome}": ${s._count.leads} lead(s) estão nela. Mova-os antes.`);
  }
  await prisma.$transaction(async (tx) => {
    await tx.workflowSituacao.delete({ where: { id } });
    await registrarHistorico(tx, ctx, "WorkflowSituacao", id, "excluida", s.nome, null);
  });
}

/**
 * Muda a situação de um registro. Valida escopo, processo e campos obrigatórios,
 * grava histórico, atualiza o vencimento pelo prazo da situação e notifica o responsável.
 */
export async function mover(ctx: Contexto, entidade: "Lead", id: string, situacaoId: string) {
  if (entidade !== "Lead") throw new ErroNegocio("Processo ainda não suportado.");
  return prisma.$transaction((tx) => moverLeadNaTransacao(tx, ctx, id, situacaoId));
}

/** Mesmo que mover(), mas dentro de uma transação já aberta. */
export async function moverLeadNaTransacao(tx: Tx, ctx: Contexto, id: string, situacaoId: string) {
  const lead = await tx.lead.findFirst({
    where: { AND: [escopoLead(ctx), { id }] },
    include: { pessoa: true, situacao: true },
  });
  if (!lead) throw new ErroNegocio("Lead não encontrado ou sem permissão.");

  const destino = await tx.workflowSituacao.findFirst({
    where: { id: situacaoId, empresaId: ctx.empresaId, processo: "LEAD", ativa: true },
  });
  if (!destino) throw new ErroNegocio("Situação de destino inválida.");
  if (destino.id === lead.situacaoId) return { lead, mudou: false };

  const faltando = camposFaltando(lead as never, destino.camposObrigatorios);
  if (faltando.length) throw new ErroNegocio(mensagemCamposFaltando(destino.nome, faltando));

  const vencimentoEm = destino.prazoHoras ? new Date(Date.now() + destino.prazoHoras * 3_600_000) : null;
  const atualizado = await tx.lead.update({ where: { id }, data: { situacaoId: destino.id, vencimentoEm } });
  await registrarHistorico(tx, ctx, "Lead", id, "situacao", lead.situacao.nome, destino.nome);

  if (lead.corretorId && lead.corretorId !== ctx.usuarioId) {
    await notificar(tx, {
      empresaId: ctx.empresaId,
      usuarioId: lead.corretorId,
      titulo: `Lead movido para ${destino.nome}`,
      texto: `${lead.pessoa.nome} saiu de "${lead.situacao.nome}".`,
      link: `${PAINEIS.CORRETOR.rota}/leads/${id}`,
    });
  }
  return { lead: atualizado, mudou: true };
}
