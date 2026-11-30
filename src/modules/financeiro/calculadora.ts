/**
 * Calculadora financeira PRICE e SAC. Funções puras.
 * Taxas sempre ao mês, em fração (1% = 0.01). Prazo em meses.
 */

const EPS = 1e-12;

export const price = {
  /** Prestação fixa. */
  prestacao(principal: number, taxa: number, prazo: number): number {
    if (prazo <= 0) return NaN;
    if (Math.abs(taxa) < EPS) return principal / prazo;
    return (principal * taxa) / (1 - Math.pow(1 + taxa, -prazo));
  },
  /** Valor financiável para uma prestação. */
  principal(prestacao: number, taxa: number, prazo: number): number {
    if (prazo <= 0) return NaN;
    if (Math.abs(taxa) < EPS) return prestacao * prazo;
    return (prestacao * (1 - Math.pow(1 + taxa, -prazo))) / taxa;
  },
  /** Número de meses (fracionário) para quitar. NaN se a prestação não cobre os juros. */
  prazo(principal: number, prestacao: number, taxa: number): number {
    if (Math.abs(taxa) < EPS) return principal / prestacao;
    if (prestacao <= principal * taxa) return NaN;
    return -Math.log(1 - (principal * taxa) / prestacao) / Math.log(1 + taxa);
  },
  /** Taxa mensal implícita (bisseção). NaN se não houver solução positiva. */
  taxa(principal: number, prestacao: number, prazo: number): number {
    if (prestacao * prazo < principal - 1e-9 || prazo <= 0) return NaN;
    if (Math.abs(prestacao * prazo - principal) < 1e-9) return 0;
    let lo = 0;
    let hi = 1;
    while (price.prestacao(principal, hi, prazo) < prestacao) {
      hi *= 2;
      if (hi > 1e6) return NaN;
    }
    for (let k = 0; k < 200; k++) {
      const mid = (lo + hi) / 2;
      if (price.prestacao(principal, mid, prazo) > prestacao) hi = mid;
      else lo = mid;
    }
    return (lo + hi) / 2;
  },
};

export const sac = {
  amortizacao: (principal: number, prazo: number) => principal / prazo,
  /** Prestação do mês k (1..prazo). */
  prestacaoDoMes(principal: number, taxa: number, prazo: number, k: number): number {
    const a = principal / prazo;
    return a + (principal - a * (k - 1)) * taxa;
  },
  /** Primeira prestação (a maior). */
  prestacao(principal: number, taxa: number, prazo: number): number {
    return sac.prestacaoDoMes(principal, taxa, prazo, 1);
  },
  ultimaPrestacao(principal: number, taxa: number, prazo: number): number {
    return sac.prestacaoDoMes(principal, taxa, prazo, prazo);
  },
  totalJuros(principal: number, taxa: number, prazo: number): number {
    return (taxa * principal * (prazo + 1)) / 2;
  },
  /** Principal a partir da 1ª prestação. */
  principal(primeiraPrestacao: number, taxa: number, prazo: number): number {
    return primeiraPrestacao / (1 / prazo + taxa);
  },
  /** Prazo a partir da 1ª prestação. NaN se a prestação não cobre os juros. */
  prazo(principal: number, primeiraPrestacao: number, taxa: number): number {
    const amort = primeiraPrestacao - principal * taxa;
    return amort <= 0 ? NaN : principal / amort;
  },
  /** Taxa a partir da 1ª prestação. */
  taxa(principal: number, primeiraPrestacao: number, prazo: number): number {
    const t = (primeiraPrestacao - principal / prazo) / principal;
    return t < 0 ? NaN : t;
  },
};

export type Linha = { mes: number; prestacao: number; juros: number; amortizacao: number; saldo: number };

/** Tabela de amortização mês a mês. */
export function tabela(sistema: "PRICE" | "SAC", principal: number, taxa: number, prazo: number): Linha[] {
  const linhas: Linha[] = [];
  let saldo = principal;
  const pmt = price.prestacao(principal, taxa, prazo);
  for (let mes = 1; mes <= prazo; mes++) {
    const juros = saldo * taxa;
    const amortizacao = sistema === "PRICE" ? pmt - juros : principal / prazo;
    const prestacao = sistema === "PRICE" ? pmt : amortizacao + juros;
    saldo = Math.max(0, saldo - amortizacao);
    linhas.push({ mes, prestacao, juros, amortizacao, saldo });
  }
  return linhas;
}

export const taxaAnualParaMensal = (a: number) => Math.pow(1 + a, 1 / 12) - 1;
export const taxaMensalParaAnual = (m: number) => Math.pow(1 + m, 12) - 1;
