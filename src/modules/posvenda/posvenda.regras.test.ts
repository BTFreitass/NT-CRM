import { describe, expect, it } from "vitest";
import { calcularNps, calcularPercentualObra, gerarLinhaDigitavelSimulada, statusEfetivoBoleto } from "./posvenda.regras";

describe("regras de pós-venda (NPS, boletos e obra)", () => {
  it("calcula NPS e média corretamente", () => {
    expect(calcularNps([])).toEqual({ total: 0, promotores: 0, neutros: 0, detratores: 0, nps: null, media: null });
    const r = calcularNps([10, 9, 8, 5]);
    expect(r.promotores).toBe(2);
    expect(r.neutros).toBe(1);
    expect(r.detratores).toBe(1);
    expect(r.nps).toBe(25);
    expect(r.media).toBe(8);
  });

  it("identifica boleto vencido automaticamente quando ABERTO passa do vencimento", () => {
    const ontem = new Date("2026-11-29T00:00:00Z");
    const amanha = new Date("2026-12-01T00:00:00Z");
    const agora = new Date("2026-11-30T12:00:00Z");
    expect(statusEfetivoBoleto("ABERTO", ontem, agora)).toBe("VENCIDO");
    expect(statusEfetivoBoleto("ABERTO", amanha, agora)).toBe("ABERTO");
    expect(statusEfetivoBoleto("PAGO", ontem, agora)).toBe("PAGO");
  });

  it("gera linha digitável simulada e calcula média da obra", () => {
    const linha = gerarLinhaDigitavelSimulada("12345", 1500.5, new Date("2026-12-15T00:00:00Z"));
    expect(linha).toContain("00190.");
    expect(linha).toContain("0000150050");
    expect(calcularPercentualObra([{ percentual: 100 }, { percentual: 50 }, { percentual: 0 }])).toBe(50);
  });
});
