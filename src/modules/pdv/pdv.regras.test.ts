import { describe, expect, it } from "vitest";
import { escolherCorretorDaVez, proximaPosicao, type ItemPlantao } from "./pdv.regras";

const item = (id: string, posicao: number, extra: Partial<ItemPlantao> = {}): ItemPlantao => ({
  id: `p-${id}`,
  corretorId: id,
  empreendimentoId: null,
  status: "DISPONIVEL",
  posicao,
  checkInEm: new Date("2026-11-30T09:00:00Z"),
  ...extra,
});

describe("regras do plantão e corretor da vez", () => {
  it("escolhe o corretor disponível com menor posição", () => {
    const fila = [
      item("c1", 1, { status: "PAUSADO" }),
      item("c2", 2, { status: "DISPONIVEL" }),
      item("c3", 3, { status: "DISPONIVEL" }),
    ];
    expect(escolherCorretorDaVez(fila)?.corretorId).toBe("c2");
  });

  it("prioriza plantonista do empreendimento específico antes do plantão geral", () => {
    const fila = [
      item("geral", 1, { empreendimentoId: null }),
      item("esp", 2, { empreendimentoId: "emp-1" }),
      item("outro", 0, { empreendimentoId: "emp-2" }),
    ];
    expect(escolherCorretorDaVez(fila, "emp-1")?.corretorId).toBe("esp");
    expect(escolherCorretorDaVez(fila, "emp-3")?.corretorId).toBe("geral");
  });

  it("calcula a próxima posição no fim da fila", () => {
    expect(proximaPosicao([])).toBe(1);
    expect(proximaPosicao([{ posicao: 2 }, { posicao: 5 }, { posicao: 3 }])).toBe(6);
  });
});
