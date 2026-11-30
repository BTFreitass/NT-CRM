import { describe, expect, it } from "vitest";
import { apenasDigitos, formatarCpf, linkWhatsApp, mascararCpf, validarCnpj, validarCpf } from "./format";

describe("format", () => {
  it("valida CPF", () => {
    expect(validarCpf("529.982.247-25")).toBe(true);
    expect(validarCpf("111.111.111-11")).toBe(false);
    expect(validarCpf("529.982.247-26")).toBe(false);
  });
  it("valida CNPJ", () => {
    expect(validarCnpj("11.222.333/0001-81")).toBe(true);
    expect(validarCnpj("11.222.333/0001-82")).toBe(false);
  });
  it("mascara CPF (LGPD) e formata", () => {
    expect(mascararCpf("52998224725")).toBe("529.***.***-25");
    expect(formatarCpf("52998224725")).toBe("529.982.247-25");
  });
  it("gera link do WhatsApp com DDI", () => {
    expect(linkWhatsApp("(79) 99999-0000")).toBe("https://wa.me/5579999990000");
    expect(apenasDigitos(null)).toBe("");
  });
});
