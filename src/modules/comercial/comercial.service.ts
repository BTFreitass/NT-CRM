import "server-only";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ErroNegocio } from "@/lib/result";
import type { Contexto } from "@/lib/scope";
import { registrarHistorico } from "@/modules/historico/historico.service";
import { TEMPLATES_WHATSAPP_PADRAO } from "./templates.regras";

const templateSchema = z.object({
  titulo: z.string().trim().min(2, "Informe o título do template."),
  categoria: z.string().trim().default("WhatsApp"),
  texto: z.string().trim().min(5, "Informe o texto da mensagem."),
});

const materialSchema = z.object({
  empreendimentoId: z.preprocess((v) => (v === "" || v === undefined ? null : v), z.string().nullable()),
  titulo: z.string().trim().min(2, "Informe o título do material."),
  tipo: z.string().trim().default("BOOK"),
  url: z.string().trim().url("Informe uma URL válida (https://...)."),
  descricao: z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? null : v), z.string().trim().max(300).nullable().optional()),
});

const comunicadoSchema = z.object({
  titulo: z.string().trim().min(3, "Informe o título do comunicado."),
  conteudo: z.string().trim().min(5, "Escreva o conteúdo do comunicado."),
  destaque: z.boolean().default(false),
});

export async function listarTemplatesAtivos(empresaId: string) {
  const salvos = await prisma.templateMensagem.findMany({
    where: { empresaId, ativo: true },
    orderBy: { criadoEm: "asc" },
  });
  if (salvos.length > 0) return salvos.map((t) => ({ id: t.id, titulo: t.titulo, texto: t.texto }));
  return TEMPLATES_WHATSAPP_PADRAO;
}

export async function listarCentralComercial(ctx: Contexto) {
  const [materiais, comunicados, templates] = await Promise.all([
    prisma.materialEmpreendimento.findMany({
      where: { empresaId: ctx.empresaId },
      include: { empreendimento: { select: { id: true, nome: true } } },
      orderBy: { criadoEm: "desc" },
    }),
    prisma.comunicado.findMany({
      where: { empresaId: ctx.empresaId },
      include: { autor: { select: { nome: true } } },
      orderBy: [{ destaque: "desc" }, { criadoEm: "desc" }],
      take: 30,
    }),
    prisma.templateMensagem.findMany({
      where: { empresaId: ctx.empresaId },
      orderBy: { criadoEm: "desc" },
    }),
  ]);
  return { materiais, comunicados, templates };
}

export async function criarTemplateMensagem(ctx: Contexto, dados: unknown) {
  if (ctx.perfil !== "GESTOR") throw new ErroNegocio("Somente o gestor gerencia templates.");
  const d = templateSchema.parse(dados);
  return prisma.templateMensagem.create({ data: { ...d, empresaId: ctx.empresaId } });
}

export async function excluirTemplateMensagem(ctx: Contexto, id: string) {
  if (ctx.perfil !== "GESTOR") throw new ErroNegocio("Somente o gestor exclui templates.");
  await prisma.templateMensagem.deleteMany({ where: { id, empresaId: ctx.empresaId } });
}

export async function criarMaterial(ctx: Contexto, dados: unknown) {
  if (ctx.perfil !== "GESTOR") throw new ErroNegocio("Somente o gestor cadastra materiais.");
  const d = materialSchema.parse(dados);
  return prisma.$transaction(async (tx) => {
    const m = await tx.materialEmpreendimento.create({
      data: {
        empresaId: ctx.empresaId,
        empreendimentoId: d.empreendimentoId ?? null,
        titulo: d.titulo,
        tipo: d.tipo,
        url: d.url,
        descricao: d.descricao ?? null,
      },
    });
    await registrarHistorico(tx, ctx, "MaterialEmpreendimento", m.id, "criado", null, m.titulo);
    return m;
  });
}

export async function excluirMaterial(ctx: Contexto, id: string) {
  if (ctx.perfil !== "GESTOR") throw new ErroNegocio("Somente o gestor exclui materiais.");
  await prisma.materialEmpreendimento.deleteMany({ where: { id, empresaId: ctx.empresaId } });
}

export async function criarComunicado(ctx: Contexto, dados: unknown) {
  if (ctx.perfil !== "GESTOR") throw new ErroNegocio("Somente o gestor publica comunicados.");
  const d = comunicadoSchema.parse(dados);
  return prisma.$transaction(async (tx) => {
    const c = await tx.comunicado.create({
      data: { empresaId: ctx.empresaId, autorId: ctx.usuarioId, ...d },
    });
    await registrarHistorico(tx, ctx, "Comunicado", c.id, "publicado", null, c.titulo);
    return c;
  });
}

export async function excluirComunicado(ctx: Contexto, id: string) {
  if (ctx.perfil !== "GESTOR") throw new ErroNegocio("Somente o gestor exclui comunicados.");
  await prisma.comunicado.deleteMany({ where: { id, empresaId: ctx.empresaId } });
}
