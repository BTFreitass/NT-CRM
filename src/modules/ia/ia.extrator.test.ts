import { describe, expect, it } from "vitest";
import { extrairDadosDocumentoHeuristica, qualificarMensagemHeuristica } from "./ia.extrator";

describe("módulo de IA (qualificação SDR e leitura de documentos)", () => {
  it("qualifica mensagem de lead identificando tipologia, FGTS, renda e urgência", () => {
    const r = qualificarMensagemHeuristica(
      "Oi, quero fazer uma simulação de 2 quartos usando FGTS. Minha renda é R$ 6.500,00 e quero visitar esse fim de semana!",
    );
    expect(r.tipologiaDesejada).toContain("2 quartos");
    expect(r.possuiFgts).toBe(true);
    expect(r.rendaEstimada).toBe(6500);
    expect(r.urgencia).toBe("ALTA");
    expect(r.respostaSugerida.length).toBeGreaterThan(20);
  });

  it("extrai nome, CPF, renda e tipo de documento de texto de holerite", () => {
    const r = extrairDadosDocumentoHeuristica(
      "HOLERITE MENSAL\nFuncionário: Carlos Eduardo Santos\nCPF: 123.456.789-01\nSalário Bruto: R$ 7.850,40\nData: 05/11/2026\nEmail: carlos@empresa.com.br",
    );
    expect(r.tipoDocumento).toBe("COMPROVANTE_RENDA");
    expect(r.nome).toBe("Carlos Eduardo Santos");
    expect(r.cpf).toBe("12345678901");
    expect(r.rendaMensal).toBe(7850.4);
    expect(r.dataDetectada).toBe("05/11/2026");
    expect(r.email).toBe("carlos@empresa.com.br");
  });
});
