import { price, sac, taxaAnualParaMensal } from "./calculadora";

/**
 * Simulador de financiamento habitacional. Pura.
 * Comprometimento máximo de renda (padrão 30%) define a 1ª prestação possível; daí sai
 * o valor financiável e, somando entrada, FGTS e subsídio, o valor de imóvel compatível.
 */
export type EntradaSimulacao = {
  renda: number;
  entrada: number;
  fgts: number;
  subsidio: number;
  taxaAnual: number; // % a.a. (ex.: 8.16)
  prazoMeses: number;
  sistema: "SAC" | "PRICE";
  comprometimento?: number; // % da renda (padrão 30)
  valorImovel?: number; // opcional: compara com um imóvel específico
};

export function simularFinanciamento(e: EntradaSimulacao) {
  const i = taxaAnualParaMensal(e.taxaAnual / 100);
  const prestacaoMaxima = (e.renda * (e.comprometimento ?? 30)) / 100;
  const financiavel = Math.max(0, e.sistema === "PRICE" ? price.principal(prestacaoMaxima, i, e.prazoMeses) : sac.principal(prestacaoMaxima, i, e.prazoMeses));
  const recursosProprios = e.entrada + e.fgts + e.subsidio;
  const imovelPossivel = financiavel + recursosProprios;
  let comparacao: null | { necessarioFinanciar: number; prestacao: number; cabeNaRenda: boolean; faltaEntrada: number } = null;
  if (e.valorImovel && e.valorImovel > 0) {
    const necessario = Math.max(0, e.valorImovel - recursosProprios);
    const prestacao = necessario === 0 ? 0 : e.sistema === "PRICE" ? price.prestacao(necessario, i, e.prazoMeses) : sac.prestacao(necessario, i, e.prazoMeses);
    comparacao = {
      necessarioFinanciar: Math.round(necessario * 100) / 100,
      prestacao: Math.round(prestacao * 100) / 100,
      cabeNaRenda: prestacao <= prestacaoMaxima + 0.005,
      faltaEntrada: Math.max(0, Math.round((e.valorImovel - imovelPossivel) * 100) / 100),
    };
  }
  return {
    taxaMensal: i,
    prestacaoMaxima: Math.round(prestacaoMaxima * 100) / 100,
    financiavel: Math.round(financiavel * 100) / 100,
    recursosProprios,
    imovelPossivel: Math.round(imovelPossivel * 100) / 100,
    comparacao,
  };
}
