import { describe, expect, it } from "vitest";
import { camposFaltando } from "./workflow.campos";

describe("camposFaltando", () => {
  const lead = { motivoPerda: null, empreendimentoId: "e1", pessoa: { cpf: "", rendaFamiliar: null, telefone: "799" } };
  it("aponta campos vazios da pessoa e do lead", () => {
    expect(camposFaltando(lead, ["cpf", "rendaFamiliar", "telefone", "motivoPerda", "empreendimentoId"])).toEqual([
      "CPF",
      "Renda familiar",
      "Motivo da perda",
    ]);
  });
  it("ignora campos desconhecidos", () => {
    expect(camposFaltando(lead, ["inexistente"])).toEqual([]);
  });
});
