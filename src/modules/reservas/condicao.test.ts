import { describe, expect, it } from "vitest";
import { gerarParcelas, percentualDesconto, resumoPorSerie, somaPercentuais, type Serie } from "./condicao";

const series: Serie[] = [
  { tipo: "SINAL", percentual: 5, parcelas: 1, inicioMeses: 0, intervaloMeses: 1 },
  { tipo: "MENSAL", percentual: 10, parcelas: 36, inicioMeses: 1, intervaloMeses: 1 },
  { tipo: "INTERMEDIARIA", percentual: 5, parcelas: 3, inicioMeses: 6, intervaloMeses: 6 },
  { tipo: "FINANCIAMENTO", percentual: 80, parcelas: 1, inicioMeses: 40, intervaloMeses: 1 },
];

describe("gerarParcelas", () => {
  const base = new Date("2026-12-01T12:00:00Z");
  const p = gerarParcelas(239_900, series, base);

  it("soma exatamente o valor total, sem perder centavos", () => {
    expect(Math.round(p.reduce((a, x) => a + x.valor, 0) * 100)).toBe(23_990_000);
    expect(p).toHaveLength(1 + 36 + 3 + 1);
  });

  it("vencimentos seguem início e intervalo", () => {
    const inter = p.filter((x) => x.serie === "INTERMEDIARIA").map((x) => x.vencimento.toISOString().slice(0, 7));
    expect(inter).toEqual(["2027-06", "2027-12", "2028-06"]);
    expect(p.find((x) => x.serie === "FINANCIAMENTO")!.vencimento.toISOString().slice(0, 7)).toBe("2030-04");
  });

  it("ajusta o último dia do mês (31/01 + 1 mês = 28/02)", () => {
    const r = gerarParcelas(300, [{ tipo: "MENSAL", percentual: 100, parcelas: 3, inicioMeses: 0, intervaloMeses: 1 }], new Date("2027-01-31T12:00:00Z"));
    expect(r.map((x) => x.vencimento.toISOString().slice(0, 10))).toEqual(["2027-01-31", "2027-02-28", "2027-03-31"]);
    expect(r.map((x) => x.valor)).toEqual([100, 100, 100]);
  });

  it("resumo por série e percentuais", () => {
    const r = resumoPorSerie(p);
    expect(r.find((x) => x.serie === "MENSAL")).toMatchObject({ quantidade: 36, total: 23_990 });
    expect(somaPercentuais(series)).toBe(100);
  });

  it("desconto", () => {
    expect(percentualDesconto(200_000, 190_000)).toBe(5);
  });
});
