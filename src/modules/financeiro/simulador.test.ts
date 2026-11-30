import { describe, expect, it } from "vitest";
import { simularFinanciamento } from "./simulador";

describe("simularFinanciamento", () => {
  const base = { renda: 6000, entrada: 20000, fgts: 15000, subsidio: 0, taxaAnual: 8.16, prazoMeses: 360, sistema: "PRICE" as const };
  it("30% da renda define a prestação máxima e o valor financiável", () => {
    const r = simularFinanciamento(base);
    expect(r.prestacaoMaxima).toBe(1800);
    expect(r.financiavel).toBeGreaterThan(230000);
    expect(r.financiavel).toBeLessThan(250000);
    expect(r.imovelPossivel).toBeCloseTo(r.financiavel + 35000, 2);
  });
  it("SAC financia menos que PRICE com a mesma 1ª parcela", () => {
    expect(simularFinanciamento({ ...base, sistema: "SAC" }).financiavel).toBeLessThan(simularFinanciamento(base).financiavel);
  });
  it("compara com um imóvel: cabe ou falta entrada", () => {
    const cabe = simularFinanciamento({ ...base, valorImovel: 200000 });
    expect(cabe.comparacao).toMatchObject({ necessarioFinanciar: 165000, cabeNaRenda: true, faltaEntrada: 0 });
    const naoCabe = simularFinanciamento({ ...base, valorImovel: 400000 });
    expect(naoCabe.comparacao?.cabeNaRenda).toBe(false);
    expect(naoCabe.comparacao!.faltaEntrada).toBeGreaterThan(100000);
  });
});
