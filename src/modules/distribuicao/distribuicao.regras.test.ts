import { describe, expect, it } from "vitest";
import { escolherFila, escolherProximoMembro, pontuarFila, type CandidatoFila, type CandidatoMembro } from "./distribuicao.regras";

const membro = (id: string, ordem: number, extra: Partial<CandidatoMembro> = {}): CandidatoMembro => ({
  id: `m-${id}`,
  corretorId: id,
  corretorNome: `Corretor ${id}`,
  corretorAtivo: true,
  ordem,
  ativo: true,
  recebidos: 0,
  ultimoRecebidoEm: null,
  ...extra,
});

describe("regras de distribuição (roleta)", () => {
  it("pontua especificidade: empreendimento + origem > empreendimento > origem > geral", () => {
    const alvo = { empreendimentoId: "emp1", origem: "Meta Ads" };
    expect(pontuarFila({ empreendimentoId: null, origem: null, ativa: true }, alvo)).toBe(0);
    expect(pontuarFila({ empreendimentoId: null, origem: "meta ads", ativa: true }, alvo)).toBe(1);
    expect(pontuarFila({ empreendimentoId: "emp1", origem: null, ativa: true }, alvo)).toBe(2);
    expect(pontuarFila({ empreendimentoId: "emp1", origem: "Meta Ads", ativa: true }, alvo)).toBe(3);
    expect(pontuarFila({ empreendimentoId: "emp2", origem: null, ativa: true }, alvo)).toBe(-1);
    expect(pontuarFila({ empreendimentoId: "emp1", origem: "Site", ativa: true }, alvo)).toBe(-1);
    expect(pontuarFila({ empreendimentoId: null, origem: null, ativa: false }, alvo)).toBe(-1);
  });

  it("faz rodízio justo priorizando quem nunca recebeu e depois quem recebeu há mais tempo", () => {
    const t1 = new Date("2026-11-30T10:00:00Z");
    const t2 = new Date("2026-11-30T11:00:00Z");

    const lista = [
      membro("c1", 0, { recebidos: 2, ultimoRecebidoEm: t2 }),
      membro("c2", 1, { recebidos: 1, ultimoRecebidoEm: t1 }),
      membro("c3", 2, { recebidos: 0, ultimoRecebidoEm: null }),
    ];
    expect(escolherProximoMembro(lista)?.corretorId).toBe("c3");

    const todosReceberam = [
      membro("c1", 0, { recebidos: 2, ultimoRecebidoEm: t2 }),
      membro("c2", 1, { recebidos: 1, ultimoRecebidoEm: t1 }),
    ];
    expect(escolherProximoMembro(todosReceberam)?.corretorId).toBe("c2");
  });

  it("ignora membros pausados ou corretores inativos", () => {
    const lista = [
      membro("c1", 0, { ativo: false }),
      membro("c2", 1, { corretorAtivo: false }),
      membro("c3", 2, { ativo: true, corretorAtivo: true }),
    ];
    expect(escolherProximoMembro(lista)?.corretorId).toBe("c3");
    expect(escolherProximoMembro(lista.slice(0, 2))).toBeNull();
  });

  it("faz fallback para fila geral se a fila específica não tiver corretores elegíveis", () => {
    const filas: CandidatoFila[] = [
      {
        id: "f-esp",
        nome: "Específica vazia",
        empreendimentoId: "emp1",
        origem: "Site",
        ativa: true,
        prioridade: 10,
        membros: [membro("c1", 0, { ativo: false })],
      },
      {
        id: "f-geral",
        nome: "Geral",
        empreendimentoId: null,
        origem: null,
        ativa: true,
        prioridade: 0,
        membros: [membro("c2", 0)],
      },
    ];
    const escolha = escolherFila(filas, { empreendimentoId: "emp1", origem: "Site" });
    expect(escolha?.fila.id).toBe("f-geral");
    expect(escolha?.membro.corretorId).toBe("c2");
  });
});
