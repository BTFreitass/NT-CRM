import { describe, expect, it } from "vitest";
import { deveBloquearPorInadimplencia, obterDefinicaoPlano, percentualUso } from "./planos.regras";

describe("regras de planos e inadimplência SaaS", () => {
  it("calcula percentual de uso limitado a 100%", () => {
    expect(percentualUso(5, 10)).toBe(50);
    expect(percentualUso(15, 10)).toBe(100);
    expect(obterDefinicaoPlano("profissional").limiteUsuarios).toBe(50);
  });

  it("bloqueia apenas quando há fatura em aberto vencida além da tolerância", () => {
    const agora = new Date("2026-11-30T12:00:00Z");
    const ha3Dias = new Date("2026-11-27T12:00:00Z");
    const ha10Dias = new Date("2026-11-20T12:00:00Z");

    expect(deveBloquearPorInadimplencia([{ status: "ABERTA", vencimento: ha3Dias }], agora, 7)).toBe(false);
    expect(deveBloquearPorInadimplencia([{ status: "PAGA", vencimento: ha10Dias }], agora, 7)).toBe(false);
    expect(deveBloquearPorInadimplencia([{ status: "ABERTA", vencimento: ha10Dias }], agora, 7)).toBe(true);
  });
});
