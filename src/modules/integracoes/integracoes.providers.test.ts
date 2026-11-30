import { describe, expect, it } from "vitest";
import { despacharAssinaturaEletronica, despacharWhatsApp } from "./integracoes.providers";

describe("provedores plugáveis de integração (modo simulação e validação)", () => {
  it("simula envio de WhatsApp normalizando DDI 55", async () => {
    const r = await despacharWhatsApp({
      provedor: "SIMULACAO",
      modoSimulacao: true,
      config: {},
      telefone: "(79) 99988-7766",
      texto: "Olá!",
    });
    expect(r.ok).toBe(true);
    expect(r.status).toBe("SIMULADO");
    expect(r.detalhes).toContain("+5579999887766");
  });

  it("exige credenciais quando Meta Cloud está em modo produção", async () => {
    const r = await despacharWhatsApp({
      provedor: "META_CLOUD",
      modoSimulacao: false,
      config: {},
      telefone: "79999887766",
      texto: "Olá!",
    });
    expect(r.ok).toBe(false);
    expect(r.status).toBe("ERRO");
  });

  it("simula criação de envelope de assinatura eletrônica", async () => {
    const r = await despacharAssinaturaEletronica({
      provedor: "ZAPSIGN",
      modoSimulacao: true,
      config: {},
      contratoId: "c1",
      titulo: "Contrato 101",
      signatarioNome: "Maria",
      signatarioEmail: "maria@exemplo.com",
    });
    expect(r.ok).toBe(true);
    expect(r.status).toBe("SIMULADO");
    expect(r.externaId).toMatch(/^sim-sig-/);
    expect(r.urlAssinatura).toContain("https://");
  });
});
