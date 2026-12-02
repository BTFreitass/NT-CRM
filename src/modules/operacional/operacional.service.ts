import "server-only";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { Contexto } from "@/lib/scope";

// ───────────────────────── Quadro de Chaves ─────────────────────────

const chaveSchema = z.object({
  codigoChave: z.string().min(1, "Informe o código da chave"),
  imovelTitulo: z.string().min(3, "Informe o imóvel"),
  responsavelNome: z.string().min(2, "Informe quem retirou a chave"),
  finalidade: z.string().default("Visita"),
  previsaoDevolucao: z.string().optional(),
  observacoes: z.string().optional(),
});

export async function listarChaves(ctx: Contexto) {
  return prisma.chaveMovimentacao.findMany({
    where: { empresaId: ctx.empresaId },
    orderBy: [{ status: "desc" }, { retiradaEm: "desc" }],
    take: 80,
  });
}

export async function registrarRetiradaChave(ctx: Contexto, raw: z.input<typeof chaveSchema>) {
  const parsed = chaveSchema.safeParse(raw);
  if (!parsed.success) return { ok: false as const, erro: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  const d = parsed.data;
  await prisma.chaveMovimentacao.create({
    data: {
      empresaId: ctx.empresaId,
      codigoChave: d.codigoChave.trim(),
      imovelTitulo: d.imovelTitulo.trim(),
      responsavelNome: d.responsavelNome.trim(),
      finalidade: d.finalidade.trim() || "Visita",
      previsaoDevolucao: d.previsaoDevolucao ? new Date(d.previsaoDevolucao) : null,
      observacoes: d.observacoes?.trim() || null,
    },
  });
  return { ok: true as const };
}

export async function devolverChave(ctx: Contexto, id: string) {
  const reg = await prisma.chaveMovimentacao.findFirst({ where: { id, empresaId: ctx.empresaId } });
  if (!reg) return { ok: false as const, erro: "Registro não encontrado." };
  await prisma.chaveMovimentacao.update({
    where: { id: reg.id },
    data: { status: "DEVOLVIDA", devolvidaEm: new Date() },
  });
  return { ok: true as const };
}

// ───────────────────────── Financeiro Interno ─────────────────────────

const lancamentoSchema = z.object({
  tipo: z.enum(["RECEITA", "DESPESA"]),
  categoria: z.string().min(2, "Informe a categoria"),
  descricao: z.string().min(3, "Informe a descrição"),
  valor: z.coerce.number().positive("Valor deve ser maior que zero"),
  vencimento: z.string().min(8, "Informe a data de vencimento"),
  contaBancaria: z.string().optional(),
});

export async function listarFinanceiro(ctx: Contexto) {
  const itens = await prisma.lancamentoFinanceiro.findMany({
    where: { empresaId: ctx.empresaId },
    orderBy: [{ status: "asc" }, { vencimento: "asc" }],
    take: 120,
  });
  let receitasPagas = 0;
  let receitasAbertas = 0;
  let despesasPagas = 0;
  let despesasAbertas = 0;
  for (const i of itens) {
    const v = Number(i.valor);
    if (i.status === "CANCELADO") continue;
    if (i.tipo === "RECEITA") {
      if (i.status === "PAGO") receitasPagas += v;
      else receitasAbertas += v;
    } else {
      if (i.status === "PAGO") despesasPagas += v;
      else despesasAbertas += v;
    }
  }
  return {
    itens,
    resumo: {
      receitasPagas,
      receitasAbertas,
      despesasPagas,
      despesasAbertas,
      saldoRealizado: receitasPagas - despesasPagas,
      saldoPrevisto: receitasPagas + receitasAbertas - (despesasPagas + despesasAbertas),
    },
  };
}

export async function criarLancamentoFinanceiro(ctx: Contexto, raw: z.input<typeof lancamentoSchema>) {
  const parsed = lancamentoSchema.safeParse(raw);
  if (!parsed.success) return { ok: false as const, erro: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  const d = parsed.data;
  await prisma.lancamentoFinanceiro.create({
    data: {
      empresaId: ctx.empresaId,
      tipo: d.tipo,
      categoria: d.categoria.trim(),
      descricao: d.descricao.trim(),
      valor: d.valor,
      vencimento: new Date(d.vencimento),
      contaBancaria: d.contaBancaria?.trim() || null,
    },
  });
  return { ok: true as const };
}

export async function baixarLancamentoFinanceiro(ctx: Contexto, id: string) {
  const reg = await prisma.lancamentoFinanceiro.findFirst({ where: { id, empresaId: ctx.empresaId } });
  if (!reg) return { ok: false as const, erro: "Lançamento não encontrado." };
  await prisma.lancamentoFinanceiro.update({
    where: { id: reg.id },
    data: { status: "PAGO", pagoEm: new Date() },
  });
  return { ok: true as const };
}

// ───────────────────────── Índices de Reajuste ─────────────────────────

const indiceSchema = z.object({
  sigla: z.enum(["INCC", "IPCA", "IGPM"]),
  competencia: z.string().regex(/^\d{4}-\d{2}$/, "Competência deve ser AAAA-MM"),
  percentual: z.coerce.number().min(-20).max(50),
});

export async function listarIndices(ctx: Contexto) {
  return prisma.indiceReajuste.findMany({
    where: { empresaId: ctx.empresaId },
    orderBy: [{ competencia: "desc" }, { sigla: "asc" }],
    take: 60,
  });
}

export async function salvarIndice(ctx: Contexto, raw: z.input<typeof indiceSchema>) {
  const parsed = indiceSchema.safeParse(raw);
  if (!parsed.success) return { ok: false as const, erro: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  const d = parsed.data;
  await prisma.indiceReajuste.upsert({
    where: { empresaId_sigla_competencia: { empresaId: ctx.empresaId, sigla: d.sigla, competencia: d.competencia } },
    create: { empresaId: ctx.empresaId, sigla: d.sigla, competencia: d.competencia, percentual: d.percentual },
    update: { percentual: d.percentual },
  });
  return { ok: true as const };
}

// ───────────────────────── Seguros Imobiliários ─────────────────────────

const seguroSchema = z.object({
  tipo: z.enum(["FIANCA", "INCENDIO", "HABITACIONAL"]),
  seguradora: z.string().min(2, "Informe a seguradora"),
  apolice: z.string().optional(),
  clienteNome: z.string().min(2, "Informe o cliente"),
  imovelReferencia: z.string().min(2, "Informe o imóvel/unidade"),
  valorPremio: z.coerce.number().positive("Valor do prêmio deve ser positivo"),
  vigenciaInicio: z.string().min(8),
  vigenciaFim: z.string().min(8),
  status: z.enum(["COTACAO", "ATIVO", "RENOVAR", "CANCELADO"]).default("ATIVO"),
});

export async function listarSeguros(ctx: Contexto) {
  return prisma.seguroImobiliario.findMany({
    where: { empresaId: ctx.empresaId },
    orderBy: { vigenciaFim: "asc" },
    take: 80,
  });
}

export async function criarSeguro(ctx: Contexto, raw: z.input<typeof seguroSchema>) {
  const parsed = seguroSchema.safeParse(raw);
  if (!parsed.success) return { ok: false as const, erro: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  const d = parsed.data;
  await prisma.seguroImobiliario.create({
    data: {
      empresaId: ctx.empresaId,
      tipo: d.tipo,
      seguradora: d.seguradora.trim(),
      apolice: d.apolice?.trim() || null,
      clienteNome: d.clienteNome.trim(),
      imovelReferencia: d.imovelReferencia.trim(),
      valorPremio: d.valorPremio,
      vigenciaInicio: new Date(d.vigenciaInicio),
      vigenciaFim: new Date(d.vigenciaFim),
      status: d.status,
    },
  });
  return { ok: true as const };
}

// ───────────────────────── Academia / Treinamentos ─────────────────────────

const treinamentoSchema = z.object({
  titulo: z.string().min(3, "Informe o título da aula"),
  categoria: z.string().min(2, "Informe a categoria"),
  urlVideo: z.string().url("Informe uma URL válida (YouTube/Vimeo)"),
  duracao: z.string().optional(),
  descricao: z.string().optional(),
});

export async function listarTreinamentos(ctx: Contexto) {
  return prisma.treinamentoVideo.findMany({
    where: { empresaId: ctx.empresaId },
    orderBy: [{ ordem: "asc" }, { criadoEm: "desc" }],
    take: 60,
  });
}

export async function criarTreinamento(ctx: Contexto, raw: z.input<typeof treinamentoSchema>) {
  const parsed = treinamentoSchema.safeParse(raw);
  if (!parsed.success) return { ok: false as const, erro: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  const d = parsed.data;
  await prisma.treinamentoVideo.create({
    data: {
      empresaId: ctx.empresaId,
      titulo: d.titulo.trim(),
      categoria: d.categoria.trim(),
      urlVideo: d.urlVideo.trim(),
      duracao: d.duracao?.trim() || null,
      descricao: d.descricao?.trim() || null,
    },
  });
  return { ok: true as const };
}
