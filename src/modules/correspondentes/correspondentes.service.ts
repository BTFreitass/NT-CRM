import "server-only";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ErroNegocio } from "@/lib/result";
import { escopoPreCadastro, type Contexto } from "@/lib/scope";
import { apenasDigitos, validarCnpj } from "@/lib/format";
import { registrarHistorico } from "@/modules/historico/historico.service";
import { indicadoresRepasse } from "@/modules/repasses/repasses.service";
import { listarSituacoes } from "@/modules/workflow/workflow.service";

export const correspondenteSchema = z.object({
  razaoSocial: z.string().trim().min(3, "Informe a razão social."),
  cnpj: z.string().transform(apenasDigitos).refine(validarCnpj, "CNPJ inválido."),
  bancos: z.preprocess((v) => (typeof v === "string" ? v.split(",").map((b) => b.trim()).filter(Boolean) : v), z.array(z.string()).default([])),
  ativo: z.boolean().default(true),
  empreendimentoIds: z.array(z.string()).default([]),
});

export async function listarCorrespondentes(ctx: Contexto) {
  if (ctx.perfil !== "GESTOR") throw new ErroNegocio("Somente o gestor.");
  return prisma.correspondente.findMany({
    where: { empresaId: ctx.empresaId },
    include: { empreendimentos: { select: { empreendimentoId: true } }, _count: { select: { usuarios: true, preCadastros: true, repasses: true } } },
    orderBy: { razaoSocial: "asc" },
  });
}

export async function salvarCorrespondente(ctx: Contexto, id: string | null, dados: unknown) {
  if (ctx.perfil !== "GESTOR") throw new ErroNegocio("Somente o gestor cadastra correspondentes.");
  const { empreendimentoIds, ...d } = correspondenteSchema.parse(dados);
  const dup = await prisma.correspondente.findFirst({ where: { empresaId: ctx.empresaId, cnpj: d.cnpj, NOT: id ? { id } : undefined } });
  if (dup) throw new ErroNegocio("Já existe um correspondente com este CNPJ.");
  const emps = await prisma.empreendimento.findMany({ where: { empresaId: ctx.empresaId, id: { in: empreendimentoIds } }, select: { id: true } });
  return prisma.$transaction(async (tx) => {
    const c = id ? await tx.correspondente.update({ where: { id, empresaId: ctx.empresaId }, data: d }) : await tx.correspondente.create({ data: { ...d, empresaId: ctx.empresaId } });
    await tx.empreendimentoCorrespondente.deleteMany({ where: { correspondenteId: c.id } });
    if (emps.length) await tx.empreendimentoCorrespondente.createMany({ data: emps.map((e) => ({ correspondenteId: c.id, empreendimentoId: e.id })) });
    await registrarHistorico(tx, ctx, "Correspondente", c.id, id ? "editado" : "criado", null, c.razaoSocial);
    return c.id;
  });
}

/** Indicadores do painel do correspondente (e do gestor): fila, aprovação, tempo de análise, repasses. */
export async function painelCorrespondente(ctx: Contexto) {
  const base = escopoPreCadastro(ctx);
  const situacoes = await listarSituacoes(ctx, "PRECADASTRO");
  // Fila: pré-cadastros abertos em situações que o correspondente pode tocar ou que aguardam por ele
  const daFila = situacoes.filter((s) => !s.finaliza && !s.cancela && (s.perfisPermitidos.includes("CORRESPONDENTE") || /correspondente/i.test(s.nome)));
  const desde = new Date(Date.now() - 90 * 86_400_000);
  const [fila, aprovados, reprovados, encerrados, porSituacao, repasses] = await Promise.all([
    prisma.preCadastro.findMany({
      where: { AND: [base, { situacaoId: { in: daFila.map((s) => s.id) } }] },
      include: { pessoa: { select: { nome: true } }, corretor: { select: { nome: true } }, empreendimento: { select: { nome: true } }, situacao: { select: { nome: true, cor: true } } },
      orderBy: { atualizadoEm: "asc" },
      take: 30,
    }),
    prisma.preCadastro.count({ where: { AND: [base, { situacao: { finaliza: true } }, { atualizadoEm: { gte: desde } }] } }),
    prisma.preCadastro.count({ where: { AND: [base, { situacao: { cancela: true } }, { atualizadoEm: { gte: desde } }] } }),
    prisma.preCadastro.findMany({ where: { AND: [base, { OR: [{ situacao: { finaliza: true } }, { situacao: { cancela: true } }] }, { atualizadoEm: { gte: desde } }] }, select: { criadoEm: true, atualizadoEm: true } }),
    prisma.preCadastro.groupBy({ by: ["situacaoId"], where: base, _count: true }),
    indicadoresRepasse(ctx),
  ]);
  const decididos = aprovados + reprovados;
  const tempoMedioDias = encerrados.length ? Math.round((encerrados.reduce((a, p) => a + (p.atualizadoEm.getTime() - p.criadoEm.getTime()), 0) / encerrados.length / 86_400_000) * 10) / 10 : null;
  return {
    fila,
    taxaAprovacao: decididos ? Math.round((aprovados / decididos) * 1000) / 10 : null,
    aprovados,
    reprovados,
    tempoMedioDias,
    porSituacao: situacoes.map((s) => ({ id: s.id, nome: s.nome, cor: s.cor, total: porSituacao.find((x) => x.situacaoId === s.id)?._count ?? 0 })),
    repasses,
  };
}
