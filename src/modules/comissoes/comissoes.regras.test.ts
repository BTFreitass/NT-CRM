import { describe, expect, it } from "vitest";
import { calcularComissoes, escolherRegra, type RegraComissao } from "./comissoes.regras";

const r = (id: string, x: Partial<RegraComissao>): RegraComissao => ({
  id,
  empreendimentoId: null,
  imobiliariaId: null,
  corretorId: null,
  percentualImobiliaria: 4,
  percentualCorretor: 1.5,
  criadoEm: new Date("2026-01-01"),
  ...x,
});

describe("escolherRegra", () => {
  const regras = [r("geral", {}), r("emp", { empreendimentoId: "E1" }), r("imob", { imobiliariaId: "I1" }), r("cor", { corretorId: "C1" }), r("outro-emp", { empreendimentoId: "E2" })];
  it("a mais específica vence", () => {
    expect(escolherRegra(regras, { empreendimentoId: "E1", imobiliariaId: "I1", corretorId: "C1" })?.id).toBe("cor");
    expect(escolherRegra(regras, { empreendimentoId: "E1", imobiliariaId: "I1", corretorId: "C9" })?.id).toBe("imob");
    expect(escolherRegra(regras, { empreendimentoId: "E1", imobiliariaId: null, corretorId: "C9" })?.id).toBe("emp");
    expect(escolherRegra(regras, { empreendimentoId: "E3", imobiliariaId: null, corretorId: null })?.id).toBe("geral");
  });
  it("empate: a mais recente", () => {
    const rs = [r("velha", { empreendimentoId: "E1" }), r("nova", { empreendimentoId: "E1", criadoEm: new Date("2026-06-01") })];
    expect(escolherRegra(rs, { empreendimentoId: "E1", imobiliariaId: null, corretorId: null })?.id).toBe("nova");
  });
  it("sem regra aplicável", () => {
    expect(escolherRegra([r("x", { empreendimentoId: "E2" })], { empreendimentoId: "E1", imobiliariaId: null, corretorId: null })).toBeNull();
  });
});

describe("calcularComissoes", () => {
  it("gera linha da imobiliária e do corretor com centavos", () => {
    expect(calcularComissoes(239_900, { percentualImobiliaria: 4, percentualCorretor: 1.5 }, { imobiliariaId: "I", corretorId: "C" })).toEqual([
      { beneficiario: "IMOBILIARIA", percentual: 4, valor: 9596 },
      { beneficiario: "CORRETOR", percentual: 1.5, valor: 3598.5 },
    ]);
  });
  it("corretor autônomo (sem imobiliária) recebe só a parte dele", () => {
    expect(calcularComissoes(100_000, { percentualImobiliaria: 4, percentualCorretor: 2 }, { imobiliariaId: null, corretorId: "C" })).toEqual([{ beneficiario: "CORRETOR", percentual: 2, valor: 2000 }]);
  });
});
