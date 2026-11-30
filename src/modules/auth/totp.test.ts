import { describe, expect, it } from "vitest";
import { gerarCodigoTotp, gerarCodigosBackup, gerarSegredoTotp, hashCodigoBackup, montarOtpAuthUri, verificarCodigoTotp } from "./totp";

describe("TOTP (2FA RFC 6238)", () => {
  it("gera e valida código de 6 dígitos na mesma janela e com tolerância de ±30s", () => {
    const segredo = gerarSegredoTotp();
    const agora = 1_764_500_000_000;
    const codigo = gerarCodigoTotp(segredo, agora);
    expect(codigo).toMatch(/^\d{6}$/);
    expect(verificarCodigoTotp(segredo, codigo, agora)).toBe(true);
    expect(verificarCodigoTotp(segredo, codigo, agora + 25_000)).toBe(true);
    expect(verificarCodigoTotp(segredo, codigo, agora + 120_000)).toBe(false);
    expect(verificarCodigoTotp(segredo, "000000", agora)).toBe(codigo === "000000");
  });

  it("gera URI otpauth válida e códigos de recuperação com hash estável", () => {
    const uri = montarOtpAuthUri("gestor@ntcrm.com.br", "JBSWY3DPEHPK3PXP");
    expect(uri).toContain("otpauth://totp/");
    expect(uri).toContain("secret=JBSWY3DPEHPK3PXP");
    const { codigos, hashes } = gerarCodigosBackup(6);
    expect(codigos).toHaveLength(6);
    expect(hashes[0]).toBe(hashCodigoBackup(codigos[0].toLowerCase().replace("-", "")));
  });
});
