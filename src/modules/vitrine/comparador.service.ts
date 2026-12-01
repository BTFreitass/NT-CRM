import "server-only";
import { prisma } from "@/lib/prisma";
import { calcularParcelaEstimada } from "@/modules/match/match.regras";

export interface ItemComparacao {
  chave: string;
  tipo: "LANCAMENTO" | "AVULSO";
  titulo: string;
  subtitulo: string;
  local: string;
  valor: number;
  areaM2: number | null;
  precoM2: number | null;
  entradaEstimada: number;
  parcelaEstimada: number;
}

export async function obterComparacaoImoveis(slug: string, itensRaw?: string) {
  const empresa = await prisma.empresa.findFirst({
    where: { slug, ativa: true },
    select: { id: true, nome: true, slug: true },
  });
  if (!empresa) return null;

  const tokens = (itensRaw ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);

  const idsUnidade: string[] = [];
  const idsAvulso: string[] = [];
  for (const t of tokens) {
    const [tipo, id] = t.split(":");
    if (!id) continue;
    if (tipo === "LANCAMENTO") idsUnidade.push(id);
    if (tipo === "AVULSO") idsAvulso.push(id);
  }

  const [unidades, avulsos] = await Promise.all([
    idsUnidade.length > 0
      ? prisma.unidade.findMany({
          where: { empresaId: empresa.id, id: { in: idsUnidade } },
          select: {
            id: true,
            numero: true,
            tipologia: true,
            areaPrivativa: true,
            precos: { where: { tabela: { ativa: true } }, select: { valor: true }, orderBy: { valor: "asc" }, take: 1 },
            bloco: {
              select: {
                nome: true,
                etapa: { select: { empreendimento: { select: { nome: true, cidade: true, uf: true } } } },
              },
            },
          },
        })
      : Promise.resolve([]),
    idsAvulso.length > 0
      ? prisma.imovelAvulso.findMany({
          where: { empresaId: empresa.id, id: { in: idsAvulso } },
          select: {
            id: true,
            codigo: true,
            titulo: true,
            bairro: true,
            cidade: true,
            uf: true,
            quartos: true,
            vagas: true,
            areaUtil: true,
            valorVenda: true,
          },
        })
      : Promise.resolve([]),
  ]);

  const itens: ItemComparacao[] = [];

  for (const u of unidades) {
    const valor = Number(u.precos[0]?.valor ?? 0);
    if (valor <= 0) continue;
    const areaM2 = u.areaPrivativa ? Number(u.areaPrivativa) : null;
    const emp = u.bloco.etapa.empreendimento;
    itens.push({
      chave: `LANCAMENTO:${u.id}`,
      tipo: "LANCAMENTO",
      titulo: `${emp.nome} · Un. ${u.numero}`,
      subtitulo: [u.bloco.nome, u.tipologia].filter(Boolean).join(" · "),
      local: `${emp.cidade}/${emp.uf}`,
      valor,
      areaM2,
      precoM2: areaM2 && areaM2 > 0 ? Math.round(valor / areaM2) : null,
      entradaEstimada: Math.round(valor * 0.2),
      parcelaEstimada: calcularParcelaEstimada(valor),
    });
  }

  for (const im of avulsos) {
    const valor = Number(im.valorVenda ?? 0);
    if (valor <= 0) continue;
    const areaM2 = im.areaUtil ? Number(im.areaUtil) : null;
    itens.push({
      chave: `AVULSO:${im.id}`,
      tipo: "AVULSO",
      titulo: im.titulo,
      subtitulo: [im.codigo, im.quartos > 0 ? `${im.quartos}q` : null, im.vagas > 0 ? `${im.vagas} vaga(s)` : null]
        .filter(Boolean)
        .join(" · "),
      local: `${im.bairro}, ${im.cidade}/${im.uf}`,
      valor,
      areaM2,
      precoM2: areaM2 && areaM2 > 0 ? Math.round(valor / areaM2) : null,
      entradaEstimada: Math.round(valor * 0.2),
      parcelaEstimada: calcularParcelaEstimada(valor),
    });
  }

  return { empresa, itens };
}
