import { describe, expect, it } from "vitest";
import { price, sac, tabela, taxaAnualParaMensal, taxaMensalParaAnual } from "./calculadora";

describe("PRICE", () => {
  // Referência: R$ 100.000, 1% a.m., 120 meses → R$ 1.434,71
  it("prestação", () => expect(price.prestacao(100_000, 0.01, 120)).toBeCloseTo(1434.71, 2));
  it("principal", () => expect(price.principal(1434.71, 0.01, 120)).toBeCloseTo(100_000, -1));
  it("prazo", () => expect(price.prazo(100_000, 1434.71, 0.01)).toBeCloseTo(120, 2));
  it("taxa", () => expect(price.taxa(100_000, 1434.71, 120)).toBeCloseTo(0.01, 6));
  it("taxa zero", () => {
    expect(price.prestacao(1200, 0, 12)).toBe(100);
    expect(price.taxa(1200, 100, 12)).toBe(0);
  });
  it("prestação que não cobre os juros não tem prazo", () => expect(price.prazo(100_000, 900, 0.01)).toBeNaN());
});

describe("SAC", () => {
  // R$ 120.000, 1% a.m., 120 meses → amortização 1.000; 1ª 2.200; última 1.010; juros 72.600
  it("prestações e juros", () => {
    expect(sac.amortizacao(120_000, 120)).toBe(1000);
    expect(sac.prestacao(120_000, 0.01, 120)).toBeCloseTo(2200, 6);
    expect(sac.ultimaPrestacao(120_000, 0.01, 120)).toBeCloseTo(1010, 6);
    expect(sac.totalJuros(120_000, 0.01, 120)).toBeCloseTo(72_600, 6);
  });
  it("inversas", () => {
    expect(sac.principal(2200, 0.01, 120)).toBeCloseTo(120_000, 4);
    expect(sac.prazo(120_000, 2200, 0.01)).toBeCloseTo(120, 6);
    expect(sac.taxa(120_000, 2200, 120)).toBeCloseTo(0.01, 9);
  });
});

describe("tabela e conversões", () => {
  it("tabela PRICE zera o saldo e soma juros = total pago - principal", () => {
    const t = tabela("PRICE", 100_000, 0.01, 120);
    expect(t.at(-1)!.saldo).toBeCloseTo(0, 4);
    const juros = t.reduce((s, l) => s + l.juros, 0);
    expect(juros).toBeCloseTo(price.prestacao(100_000, 0.01, 120) * 120 - 100_000, 4);
  });
  it("tabela SAC confere com o total de juros", () => {
    const t = tabela("SAC", 120_000, 0.01, 120);
    expect(t.reduce((s, l) => s + l.juros, 0)).toBeCloseTo(sac.totalJuros(120_000, 0.01, 120), 4);
  });
  it("converte taxa anual ↔ mensal", () => {
    expect(taxaMensalParaAnual(taxaAnualParaMensal(0.12))).toBeCloseTo(0.12, 12);
  });
});
