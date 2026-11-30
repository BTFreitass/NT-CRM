import { describe, expect, it } from "vitest";
import { calcularScore } from "./score";

const agora = new Date("2026-11-30T12:00:00-03:00");
const diasAtras = (n: number) => new Date(agora.getTime() - n * 86_400_000);

describe("calcularScore", () => {
  it("lead vazio vale 0", () => {
    expect(calcularScore({ interacoes: [] }, agora)).toBe(0);
  });

  it("soma pontos de dados preenchidos", () => {
    const s = calcularScore(
      { telefone: "79999990000", email: "a@b.com", cpf: "52998224725", rendaFamiliar: "5000", empreendimentoId: "x", profissao: "Professor", interacoes: [] },
      agora,
    );
    expect(s).toBe(50);
  });

  it("renda zero não pontua", () => {
    expect(calcularScore({ rendaFamiliar: 0, interacoes: [] }, agora)).toBe(0);
  });

  it("conta só interações dos últimos 7 dias, até 20 pontos", () => {
    const interacoes = [1, 2, 3, 4, 5].map((d) => ({ criadoEm: diasAtras(d), tipo: "LIGACAO" }));
    expect(calcularScore({ interacoes }, agora)).toBe(20);
    expect(calcularScore({ interacoes: [{ criadoEm: diasAtras(10), tipo: "LIGACAO" }] }, agora)).toBe(0);
  });

  it("visita realizada vale 30 e o total nunca passa de 100", () => {
    const s = calcularScore(
      {
        telefone: "1",
        email: "a",
        cpf: "1",
        rendaFamiliar: 1,
        empreendimentoId: "x",
        estadoCivil: "Casado",
        interacoes: [1, 2, 3, 4].map((d) => ({ criadoEm: diasAtras(d), tipo: d === 1 ? "VISITA" : "WHATSAPP" })),
      },
      agora,
    );
    expect(s).toBe(100);
  });
});
