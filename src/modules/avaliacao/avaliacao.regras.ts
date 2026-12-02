export interface ReferenciaMercado {
  titulo: string;
  bairro: string;
  cidade: string;
  areaM2: number;
  valor: number;
}

export interface EntradaAvaliacao {
  tipo: string;
  bairro: string;
  cidade: string;
  areaM2: number;
  quartos: number;
  vagas: number;
  padrao: "ECONOMICO" | "MEDIO" | "ALTO";
  conservacao: "REFORMAR" | "BOM" | "NOVO";
  valorM2Manual?: number;
}

export interface ResultadoAvaliacao {
  valorM2Base: number;
  fatorAjuste: number;
  valorM2Ajustado: number;
  valorMinimo: number;
  valorSugerido: number;
  valorMaximo: number;
  aluguelSugerido: number;
  comparaveisUsados: Array<ReferenciaMercado & { valorM2: number }>;
  origemBase: "CARTEIRA_BAIRRO" | "CARTEIRA_CIDADE" | "REFERENCIA_MANUAL";
}

const FATOR_PADRAO = { ECONOMICO: 0.9, MEDIO: 1.0, ALTO: 1.22 } as const;
const FATOR_CONSERVACAO = { REFORMAR: 0.88, BOM: 1.0, NOVO: 1.1 } as const;

function norm(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
}

/** Calcula o Estudo de Mercado (PTAM simplificado) comparando R$/m² de imóveis da carteira + fatores de ajuste. */
export function calcularAvaliacaoMercado(
  entrada: EntradaAvaliacao,
  carteira: ReferenciaMercado[],
): ResultadoAvaliacao {
  const validos = carteira
    .filter((c) => c.areaM2 > 0 && c.valor > 0)
    .map((c) => ({ ...c, valorM2: Math.round(c.valor / c.areaM2) }));

  const mesmoBairro = validos.filter(
    (c) => norm(c.bairro) === norm(entrada.bairro) && norm(c.cidade) === norm(entrada.cidade),
  );
  const mesmaCidade = validos.filter((c) => norm(c.cidade) === norm(entrada.cidade));

  let comparaveis = mesmoBairro;
  let origemBase: ResultadoAvaliacao["origemBase"] = "CARTEIRA_BAIRRO";
  if (comparaveis.length === 0 && mesmaCidade.length > 0) {
    comparaveis = mesmaCidade;
    origemBase = "CARTEIRA_CIDADE";
  }

  let valorM2Base = entrada.valorM2Manual && entrada.valorM2Manual > 0 ? entrada.valorM2Manual : 6500;
  if (comparaveis.length > 0 && !(entrada.valorM2Manual && entrada.valorM2Manual > 0)) {
    valorM2Base = Math.round(comparaveis.reduce((acc, c) => acc + c.valorM2, 0) / comparaveis.length);
  } else {
    origemBase = "REFERENCIA_MANUAL";
  }

  const bonusVagas = 1 + Math.min(4, Math.max(0, entrada.vagas - 1)) * 0.03;
  const fatorAjuste = Number(
    (FATOR_PADRAO[entrada.padrao] * FATOR_CONSERVACAO[entrada.conservacao] * bonusVagas).toFixed(3),
  );
  const valorM2Ajustado = Math.round(valorM2Base * fatorAjuste);
  const valorSugerido = Math.round(valorM2Ajustado * Math.max(1, entrada.areaM2));
  const valorMinimo = Math.round(valorSugerido * 0.92);
  const valorMaximo = Math.round(valorSugerido * 1.08);
  const aluguelSugerido = Math.round(valorSugerido * 0.005); // ~0,5% a.m.

  return {
    valorM2Base,
    fatorAjuste,
    valorM2Ajustado,
    valorMinimo,
    valorSugerido,
    valorMaximo,
    aluguelSugerido,
    comparaveisUsados: comparaveis.slice(0, 6),
    origemBase,
  };
}
