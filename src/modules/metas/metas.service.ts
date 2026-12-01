import { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { Contexto } from "@/lib/scope";
import { diaSP } from "@/lib/datas";

export const salvarMetaSchema = z.object({
  competencia: z.string().regex(/^\d{4}-\d{2}$/, "Competência inválida (use AAAA-MM)"),
  corretorId: z.string().nullable().optional(),
  metaVgv: z.coerce.number().min(0, "Meta de VGV deve ser positiva"),
  metaVendas: z.coerce.number().int().min(0, "Meta de vendas deve ser >= 0"),
});

export function competenciaAtual(): string {
  return diaSP().slice(0, 7);
}

function intervaloCompetencia(competencia: string): { inicio: Date; fim: Date } {
  const [anoStr, mesStr] = competencia.split("-");
  const ano = Number(anoStr);
  const mes = Number(mesStr);
  const inicio = new Date(Date.UTC(ano, mes - 1, 1, 3, 0, 0)); // 00:00 America/Sao_Paulo
  const fim = new Date(Date.UTC(ano, mes, 1, 3, 0, 0));
  return { inicio, fim };
}

export interface RankingCorretorMeta {
  corretorId: string;
  nome: string;
  vendas: number;
  vgv: number;
  metaVgv: number;
  metaVendas: number;
  percentualVgv: number;
  medalha: "OURO" | "PRATA" | "BRONZE" | null;
}

export async function obterPainelMetas(ctx: Contexto, competenciaInput?: string) {
  const competencia =
    competenciaInput && /^\d{4}-\d{2}$/.test(competenciaInput) ? competenciaInput : competenciaAtual();
  const { inicio, fim } = intervaloCompetencia(competencia);

  const [metas, corretores, reservas] = await Promise.all([
    prisma.metaComercial.findMany({
      where: { empresaId: ctx.empresaId, competencia },
      orderBy: { criadoEm: "desc" },
    }),
    prisma.usuario.findMany({
      where: {
        empresaId: ctx.empresaId,
        ativo: true,
        perfis: { some: { perfil: "CORRETOR" } },
      },
      select: { id: true, nome: true },
      orderBy: { nome: "asc" },
    }),
    prisma.reserva.findMany({
      where: {
        empresaId: ctx.empresaId,
        distratadaEm: null,
        situacao: { cancela: false },
        criadoEm: { gte: inicio, lt: fim },
      },
      select: {
        corretorId: true,
        valorTotal: true,
      },
    }),
  ]);

  const metaEmpresa = metas.find((m) => m.corretorId === null);
  const metaPorCorretor = new Map(
    metas.filter((m) => m.corretorId !== null).map((m) => [m.corretorId!, m]),
  );

  const realizadoPorCorretor = new Map<string, { vendas: number; vgv: number }>();
  let vgvTotal = 0;
  let vendasTotal = 0;

  for (const r of reservas) {
    const val = Number(r.valorTotal);
    vgvTotal += val;
    vendasTotal += 1;
    const atual = realizadoPorCorretor.get(r.corretorId) ?? { vendas: 0, vgv: 0 };
    atual.vendas += 1;
    atual.vgv += val;
    realizadoPorCorretor.set(r.corretorId, atual);
  }

  const rankingBase = corretores.map((c) => {
    const real = realizadoPorCorretor.get(c.id) ?? { vendas: 0, vgv: 0 };
    const meta = metaPorCorretor.get(c.id);
    const metaVgv = meta ? Number(meta.metaVgv) : 0;
    const metaVendas = meta ? meta.metaVendas : 0;
    const percentualVgv = metaVgv > 0 ? Math.min(200, Math.round((real.vgv / metaVgv) * 100)) : 0;
    return {
      corretorId: c.id,
      nome: c.nome,
      vendas: real.vendas,
      vgv: real.vgv,
      metaVgv,
      metaVendas,
      percentualVgv,
      medalha: null as "OURO" | "PRATA" | "BRONZE" | null,
    };
  });

  rankingBase.sort((a, b) => {
    if (b.vgv !== a.vgv) return b.vgv - a.vgv;
    if (b.vendas !== a.vendas) return b.vendas - a.vendas;
    return a.nome.localeCompare(b.nome);
  });

  const medalhas: Array<"OURO" | "PRATA" | "BRONZE"> = ["OURO", "PRATA", "BRONZE"];
  const ranking: RankingCorretorMeta[] = rankingBase.map((item, idx) => ({
    ...item,
    medalha: idx < 3 && item.vgv > 0 ? medalhas[idx] : null,
  }));

  const metaEmpresaVgv = metaEmpresa ? Number(metaEmpresa.metaVgv) : 0;
  const metaEmpresaVendas = metaEmpresa ? metaEmpresa.metaVendas : 0;

  return {
    competencia,
    empresa: {
      vgvRealizado: vgvTotal,
      vendasRealizadas: vendasTotal,
      metaVgv: metaEmpresaVgv,
      metaVendas: metaEmpresaVendas,
      percentualVgv: metaEmpresaVgv > 0 ? Math.min(200, Math.round((vgvTotal / metaEmpresaVgv) * 100)) : 0,
      percentualVendas: metaEmpresaVendas > 0 ? Math.min(200, Math.round((vendasTotal / metaEmpresaVendas) * 100)) : 0,
    },
    corretores,
    ranking,
  };
}

export async function salvarMetaComercial(ctx: Contexto, raw: z.input<typeof salvarMetaSchema>) {
  const parsed = salvarMetaSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false as const, erro: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }
  const { competencia, metaVgv, metaVendas } = parsed.data;
  const corretorId = parsed.data.corretorId || null;

  if (corretorId) {
    const u = await prisma.usuario.findFirst({
      where: { id: corretorId, empresaId: ctx.empresaId },
      select: { id: true },
    });
    if (!u) return { ok: false as const, erro: "Corretor não encontrado na empresa." };
  }

  const existente = await prisma.metaComercial.findFirst({
    where: {
      empresaId: ctx.empresaId,
      competencia,
      corretorId,
    },
    select: { id: true },
  });

  if (existente) {
    await prisma.metaComercial.update({
      where: { id: existente.id },
      data: { metaVgv, metaVendas },
    });
  } else {
    await prisma.metaComercial.create({
      data: {
        empresaId: ctx.empresaId,
        competencia,
        corretorId,
        metaVgv,
        metaVendas,
      },
    });
  }

  return { ok: true as const };
}
