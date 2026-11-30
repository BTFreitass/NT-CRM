import { describe, expect, it } from "vitest";
import { montarLinkWhatsApp, renderizarTemplateMensagem } from "./templates.regras";

describe("templates de WhatsApp em 1 clique", () => {
  it("substitui variáveis e gera link wa.me com DDI 55", () => {
    const msg = renderizarTemplateMensagem("Olá {{nome}}, sou {{corretor}} do {{empreendimento}}!", {
      nome: "Maria",
      corretor: "Carlos",
      empreendimento: "Vila Nova",
    });
    expect(msg).toBe("Olá Maria, sou Carlos do Vila Nova!");
    const url = montarLinkWhatsApp("(79) 99988-7766", msg);
    expect(url).toContain("https://wa.me/5579999887766?text=");
    expect(url).toContain("Maria");
  });
});
