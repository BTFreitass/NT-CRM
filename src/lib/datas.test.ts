import { describe, expect, it } from "vitest";
import { dataHoraSP, diaSP, horaSP, intervalo, somarDias } from "./datas";

describe("datas (America/Sao_Paulo)", () => {
  it("dia em SP difere do UTC perto da meia-noite", () => {
    expect(diaSP(new Date("2026-12-01T02:00:00Z"))).toBe("2026-11-30");
  });
  it("soma dias atravessando o mês", () => {
    expect(somarDias("2026-11-30", 1)).toBe("2026-12-01");
  });
  it("semana começa no domingo", () => {
    const { dias } = intervalo("semana", "2026-12-02"); // quarta
    expect(dias[0]).toBe("2026-11-29");
    expect(dias).toHaveLength(7);
  });
  it("mês tem os dias certos", () => {
    expect(intervalo("mes", "2026-02-10").dias).toHaveLength(28);
    expect(intervalo("mes", "2026-12-31").dias.at(-1)).toBe("2026-12-31");
  });
  it("hora local ida e volta", () => {
    expect(horaSP(dataHoraSP("2026-11-30", "14:30"))).toBe("14:30");
  });
});
