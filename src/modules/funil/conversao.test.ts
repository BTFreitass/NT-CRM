import { describe, expect, it } from "vitest";
import { calcularConversoes } from "./conversao";

describe("calcularConversoes", () => {
  it("calcula % sobre a etapa anterior e sobre o topo", () => {
    const r = calcularConversoes([
      { chave: "l", nome: "Leads", quantidade: 200 },
      { chave: "v", nome: "Visitas", quantidade: 50 },
      { chave: "r", nome: "Reservas", quantidade: 10 },
      { chave: "x", nome: "Vendas", quantidade: 0 },
    ]);
    expect(r.map((e) => e.daAnterior)).toEqual([100, 25, 20, 0]);
    expect(r.map((e) => e.doTotal)).toEqual([100, 25, 5, 0]);
  });
  it("sem leads não divide por zero", () => {
    expect(calcularConversoes([{ chave: "l", nome: "L", quantidade: 0 }, { chave: "v", nome: "V", quantidade: 0 }])[1].daAnterior).toBe(0);
  });
});
