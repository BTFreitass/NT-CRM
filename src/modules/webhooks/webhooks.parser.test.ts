import { describe, expect, it } from "vitest";
import { extrairLeadDoPayload } from "./webhooks.parser";

describe("parser de webhooks de entrada", () => {
  it("normaliza payload padrão de site em português", () => {
    const r = extrairLeadDoPayload({
      nome: "Maria Silva",
      telefone: "(79) 99988-7766",
      email: "maria@exemplo.com",
      utm_source: "Google Ads",
      mensagem: "Quero tabela do 2 quartos",
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.nome).toBe("Maria Silva");
      expect(r.data.telefone).toBe("79999887766");
      expect(r.data.midia).toBe("Google Ads");
      expect(r.data.mensagem).toBe("Quero tabela do 2 quartos");
    }
  });

  it("normaliza payload no formato Meta Lead Ads com DDI 55", () => {
    const r = extrairLeadDoPayload({
      field_data: [
        { name: "full_name", values: ["João Souza"] },
        { name: "phone_number", values: ["+55 79 98877-6655"] },
        { name: "email", values: ["joao@meta.com"] },
      ],
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.nome).toBe("João Souza");
      expect(r.data.telefone).toBe("79988776655");
      expect(r.data.email).toBe("joao@meta.com");
    }
  });

  it("rejeita payload sem nome ou telefone válido", () => {
    expect(extrairLeadDoPayload({ nome: "Ana" }).ok).toBe(false);
    expect(extrairLeadDoPayload({ telefone: "79999990000" }).ok).toBe(false);
  });
});
