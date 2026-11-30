import { describe, expect, it } from "vitest";
import { camposFaltando, documentosFaltando } from "./workflow.campos";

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
  it("reserva: booleano falso conta como vazio e campos da pessoa via ponto", () => {
    const reserva = { aprovada: false, contratoAssinado: true, pessoa: { cpf: "1" } };
    expect(camposFaltando(reserva, ["aprovada", "contratoAssinado", "pessoa.cpf"], "RESERVA")).toEqual(["Aprovação do gestor"]);
  });
});

describe("documentosFaltando", () => {
  it("documento recusado não conta", () => {
    const docs = [
      { tipo: "RG", status: "OK" },
      { tipo: "Comprovante de renda", status: "RECUSADO" },
    ];
    expect(documentosFaltando(docs, ["RG", "Comprovante de renda", "CPF"])).toEqual(["Comprovante de renda", "CPF"]);
  });
});
