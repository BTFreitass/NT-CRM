/** Condição de pagamento: gera parcelas a partir das séries da tabela. Funções puras. */

export type Serie = {
  tipo: "SINAL" | "MENSAL" | "INTERMEDIARIA" | "CHAVES" | "FINANCIAMENTO";
  percentual: number; // % do valor total (ex.: 10 = 10%)
  parcelas: number;
  inicioMeses: number; // meses após a data-base para o 1º vencimento
  intervaloMeses: number;
};

export type Parcela = { serie: Serie["tipo"]; numero: number; vencimento: Date; valor: number };

export const NOME_SERIE: Record<Serie["tipo"], string> = {
  SINAL: "Sinal",
  MENSAL: "Mensais",
  INTERMEDIARIA: "Intermediárias",
  CHAVES: "Chaves",
  FINANCIAMENTO: "Financiamento",
};

const centavos = (v: number) => Math.round(v * 100);

function somarMeses(d: Date, meses: number) {
  const r = new Date(d);
  const dia = r.getUTCDate();
  r.setUTCDate(1);
  r.setUTCMonth(r.getUTCMonth() + meses);
  const ultimo = new Date(Date.UTC(r.getUTCFullYear(), r.getUTCMonth() + 1, 0)).getUTCDate();
  r.setUTCDate(Math.min(dia, ultimo));
  return r;
}

/**
 * Gera as parcelas. Trabalha em centavos para não perder dinheiro em arredondamento:
 * a diferença de cada série vai na última parcela, e a diferença entre a soma das séries
 * e o valor total vai na última parcela da série de maior valor.
 */
export function gerarParcelas(valorTotal: number, series: Serie[], dataBase: Date): Parcela[] {
  const total = centavos(valorTotal);
  const parcelas: Parcela[] = [];
  const totaisSerie: { idx: number; valor: number }[] = [];

  for (const s of series) {
    if (s.parcelas < 1 || s.percentual <= 0) continue;
    const valorSerie = Math.round((total * s.percentual) / 100);
    const base = Math.floor(valorSerie / s.parcelas);
    for (let n = 1; n <= s.parcelas; n++) {
      const valor = n === s.parcelas ? valorSerie - base * (s.parcelas - 1) : base;
      parcelas.push({ serie: s.tipo, numero: n, vencimento: somarMeses(dataBase, s.inicioMeses + (n - 1) * s.intervaloMeses), valor });
    }
    totaisSerie.push({ idx: parcelas.length - 1, valor: valorSerie });
  }

  const soma = parcelas.reduce((a, p) => a + p.valor, 0);
  const somaPercentuais = series.reduce((a, s) => a + (s.parcelas >= 1 ? s.percentual : 0), 0);
  if (parcelas.length && Math.abs(somaPercentuais - 100) < 1e-9 && soma !== total) {
    const maior = totaisSerie.reduce((a, b) => (b.valor > a.valor ? b : a));
    parcelas[maior.idx].valor += total - soma;
  }
  return parcelas.map((p) => ({ ...p, valor: p.valor / 100 }));
}

export function somaPercentuais(series: Pick<Serie, "percentual">[]) {
  return Math.round(series.reduce((a, s) => a + s.percentual, 0) * 1000) / 1000;
}

/** Resumo por série (para exibir a condição). */
export function resumoPorSerie(parcelas: Parcela[]) {
  const mapa = new Map<Serie["tipo"], { quantidade: number; total: number; primeira: Date }>();
  for (const p of parcelas) {
    const atual = mapa.get(p.serie) ?? { quantidade: 0, total: 0, primeira: p.vencimento };
    mapa.set(p.serie, { quantidade: atual.quantidade + 1, total: Math.round((atual.total + p.valor) * 100) / 100, primeira: atual.primeira });
  }
  return [...mapa.entries()].map(([serie, r]) => ({ serie, ...r }));
}

/** Desconto em % entre o valor de tabela e o negociado (negativo = acréscimo). */
export function percentualDesconto(valorTabela: number, valorNegociado: number) {
  if (valorTabela <= 0) return 0;
  return Math.round(((valorTabela - valorNegociado) / valorTabela) * 10000) / 100;
}
