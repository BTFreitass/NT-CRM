import { describe, expect, it } from "vitest";
import { gerarNumeros, totaisEspelho } from "./empreendimentos.regras";

describe("gerarNumeros", () => {
  it("gera com zeros à esquerda e prefixo", () => {
    expect(gerarNumeros(1, 3)).toEqual(["01", "02", "03"]);
    expect(gerarNumeros(101, 102, "Apto ", 3)).toEqual(["Apto 101", "Apto 102"]);
  });
  it("intervalo inválido gera lista vazia", () => {
    expect(gerarNumeros(5, 1)).toEqual([]);
  });
});

describe("totaisEspelho", () => {
  it("conta por situação e calcula % vendido", () => {
    const t = totaisEspelho([
      { situacao: "VENDIDA" },
      { situacao: "VENDIDA" },
      { situacao: "DISPONIVEL" },
      { situacao: "RESERVADA" },
    ]);
    expect(t).toMatchObject({ unidades: 4, VENDIDA: 2, DISPONIVEL: 1, RESERVADA: 1, percentualVendido: 50 });
  });
});
