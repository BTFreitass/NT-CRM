import { describe, expect, it } from "vitest";
import { calcularAvaliacaoMercado } from "./avaliacao.regras";

describe("avaliacao.regras — Estudo de Mercado (Avaliador de Imóveis)", () => {
  it("calcula valor sugerido, faixa e aluguel com base nos imóveis do mesmo bairro", () => {
    const res = calcularAvaliacaoMercado(
      {
        tipo: "Apartamento",
        bairro: "Jardins",
        cidade: "Aracaju",
        areaM2: 100,
        quartos: 3,
        vagas: 2,
        padrao: "MEDIO",
        conservacao: "BOM",
      },
      [
        { titulo: "Apto A", bairro: "Jardins", cidade: "Aracaju", areaM2: 80, valor: 560_000 }, // 7000/m²
        { titulo: "Apto B", bairro: "Jardins", cidade: "Aracaju", areaM2: 100, valor: 740_000 }, // 7400/m²
      ],
    );
    expect(res.origemBase).toBe("CARTEIRA_BAIRRO");
    expect(res.valorM2Base).toBe(7200);
    expect(res.valorSugerido).toBeGreaterThan(720_000);
    expect(res.valorMinimo).toBeLessThan(res.valorSugerido);
    expect(res.valorMaximo).toBeGreaterThan(res.valorSugerido);
    expect(res.aluguelSugerido).toBeGreaterThan(3000);
  });

  it("usa referência manual quando não há comparáveis na carteira", () => {
    const res = calcularAvaliacaoMercado(
      {
        tipo: "Casa",
        bairro: "Novo Bairro",
        cidade: "Salvador",
        areaM2: 120,
        quartos: 3,
        vagas: 1,
        padrao: "ALTO",
        conservacao: "NOVO",
        valorM2Manual: 8000,
      },
      [],
    );
    expect(res.origemBase).toBe("REFERENCIA_MANUAL");
    expect(res.valorM2Base).toBe(8000);
    expect(res.valorSugerido).toBeGreaterThan(1_000_000);
  });
});
