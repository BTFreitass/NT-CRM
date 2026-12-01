import { prisma } from "@/lib/prisma";
import type { Contexto } from "@/lib/scope";
import {
  calcularValorMaximoPorRenda,
  ranquearMatchImoveis,
  type CandidatoImovelMatch,
  type ResultadoMatchImovel,
} from "./match.regras";

export interface RadarMatchResultado {
  rendaFamiliar: number | null;
  valorMaximoSugerido: number | null;
  sugestoes: ResultadoMatchImovel[];
}

/**
 * Busca unidades disponíveis de lançamentos e imóveis avulsos da empresa
 * e ranqueia os mais compatíveis com o perfil financeiro e localização do lead.
 */
export async function sugerirImoveisParaLead(
  ctx: Contexto,
  lead: {
    empreendimentoId: string | null;
    rendaFamiliar: number | null;
    cidade: string | null;
    bairro: string | null;
  },
): Promise<RadarMatchResultado> {
  const [unidades, avulsos] = await Promise.all([
    prisma.unidade.findMany({
      where: {
        empresaId: ctx.empresaId,
        situacao: "DISPONIVEL",
        bloco: { etapa: { empreendimento: { ativo: true } } },
        precos: { some: { tabela: { ativa: true }, valor: { gt: 0 } } },
      },
      select: {
        id: true,
        numero: true,
        tipologia: true,
        areaPrivativa: true,
        precos: {
          where: { tabela: { ativa: true } },
          select: { valor: true },
          orderBy: { valor: "asc" },
          take: 1,
        },
        bloco: {
          select: {
            nome: true,
            etapa: {
              select: {
                empreendimento: {
                  select: { id: true, nome: true, cidade: true },
                },
              },
            },
          },
        },
      },
      take: 80,
    }),
    prisma.imovelAvulso.findMany({
      where: {
        empresaId: ctx.empresaId,
        status: "DISPONIVEL",
        valorVenda: { gt: 0 },
      },
      select: {
        id: true,
        codigo: true,
        titulo: true,
        cidade: true,
        bairro: true,
        quartos: true,
        areaUtil: true,
        valorVenda: true,
      },
      orderBy: { valorVenda: "asc" },
      take: 60,
    }),
  ]);

  // Para lançamentos, pega até 2 unidades mais acessíveis por empreendimento para variar as sugestões
  const unidadesComPreco = unidades
    .map((u) => ({ u, valor: Number(u.precos[0]?.valor ?? 0) }))
    .filter((x) => x.valor > 0)
    .sort((a, b) => a.valor - b.valor);

  const contagemEmp = new Map<string, number>();
  const candidatos: CandidatoImovelMatch[] = [];

  for (const { u, valor } of unidadesComPreco) {
    const emp = u.bloco.etapa.empreendimento;
    const qtd = contagemEmp.get(emp.id) ?? 0;
    if (qtd >= 2) continue;
    contagemEmp.set(emp.id, qtd + 1);
    candidatos.push({
      id: u.id,
      tipo: "LANCAMENTO",
      titulo: `${emp.nome} · Un. ${u.numero}`,
      subtitulo: [u.bloco.nome, u.tipologia, u.areaPrivativa ? `${Number(u.areaPrivativa)} m²` : null]
        .filter(Boolean)
        .join(" · "),
      valor,
      empreendimentoId: emp.id,
      cidade: emp.cidade,
      bairro: null,
      areaM2: u.areaPrivativa ? Number(u.areaPrivativa) : null,
    });
  }

  for (const im of avulsos) {
    const valor = Number(im.valorVenda ?? 0);
    if (valor <= 0) continue;
    candidatos.push({
      id: im.id,
      tipo: "AVULSO",
      titulo: im.titulo,
      subtitulo: [im.codigo, im.bairro, im.quartos > 0 ? `${im.quartos}q` : null, im.areaUtil ? `${Number(im.areaUtil)} m²` : null]
        .filter(Boolean)
        .join(" · "),
      valor,
      cidade: im.cidade,
      bairro: im.bairro,
      quartos: im.quartos,
      areaM2: im.areaUtil ? Number(im.areaUtil) : null,
    });
  }

  const sugestoes = ranquearMatchImoveis(
    {
      rendaFamiliar: lead.rendaFamiliar,
      empreendimentoId: lead.empreendimentoId,
      cidade: lead.cidade,
      bairro: lead.bairro,
    },
    candidatos,
    6,
  );

  return {
    rendaFamiliar: lead.rendaFamiliar,
    valorMaximoSugerido: lead.rendaFamiliar ? calcularValorMaximoPorRenda(lead.rendaFamiliar) : null,
    sugestoes,
  };
}
