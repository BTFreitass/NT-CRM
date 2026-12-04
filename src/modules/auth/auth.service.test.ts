import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { criarCenario, limparCenario, type Cenario } from "@/test/fixtures";
import { LIMITE_FALHAS_LOGIN, verificarCredenciais } from "./auth.service";
import { gerarCodigosBackup, gerarSegredoTotp } from "./totp";

let c: Cenario;
let email: string;
const SENHA = "senha-forte-123";

beforeAll(async () => {
  c = await criarCenario();
  email = c.usuarios.corretor1.email;
  await prisma.usuario.update({ where: { id: c.usuarios.corretor1.id }, data: { senhaHash: await bcrypt.hash(SENHA, 4) } });
});
afterEach(async () => {
  await prisma.usuario.update({
    where: { id: c.usuarios.corretor1.id },
    data: {
      senhaHash: await bcrypt.hash(SENHA, 4),
      totpAtivo: false,
      totpSecret: null,
      totpBackupHashes: [],
      falhasLogin: 0,
      bloqueadoAte: null,
      deveTrocarSenha: false,
    },
  });
});
afterAll(() => limparCenario(c));

describe("verificarCredenciais", () => {
  it("código de recuperação do 2FA funciona no login (conferido duas vezes, consumido uma)", async () => {
    const { codigos, hashes } = gerarCodigosBackup(2);
    await prisma.usuario.update({
      where: { id: c.usuarios.corretor1.id },
      data: { totpAtivo: true, totpSecret: gerarSegredoTotp(), totpBackupHashes: hashes },
    });
    const conferencia = await verificarCredenciais(email, SENHA, codigos[0], { consumirCodigoRecuperacao: false });
    expect(conferencia).toMatchObject({ exigeTotp: false, bloqueado: false });
    const authorize = await verificarCredenciais(email, SENHA, codigos[0], { consumirCodigoRecuperacao: true });
    expect(authorize).toMatchObject({ exigeTotp: false, bloqueado: false });
    // Já consumido: não serve uma segunda vez
    expect(await verificarCredenciais(email, SENHA, codigos[0])).toBeNull();
    const u = await prisma.usuario.findUniqueOrThrow({ where: { id: c.usuarios.corretor1.id } });
    expect(u.totpBackupHashes).toHaveLength(1);
  });

  it(`bloqueia por alguns minutos após ${LIMITE_FALHAS_LOGIN} senhas erradas, mesmo com a senha certa`, async () => {
    for (let i = 0; i < LIMITE_FALHAS_LOGIN; i++) expect(await verificarCredenciais(email, "errada")).toBeNull();
    expect(await verificarCredenciais(email, SENHA)).toMatchObject({ bloqueado: true });
    const u = await prisma.usuario.findUniqueOrThrow({ where: { id: c.usuarios.corretor1.id } });
    expect(u.bloqueadoAte!.getTime()).toBeGreaterThan(Date.now());
  });

  it("acerto zera o contador de falhas", async () => {
    await verificarCredenciais(email, "errada");
    await verificarCredenciais(email, "errada");
    expect(await verificarCredenciais(email, SENHA)).toMatchObject({ bloqueado: false });
    const u = await prisma.usuario.findUniqueOrThrow({ where: { id: c.usuarios.corretor1.id } });
    expect(u.falhasLogin).toBe(0);
  });

  it("entrar com a senha padrão obriga a trocar a senha", async () => {
    const anterior = process.env.PERMITIR_SENHA_PADRAO;
    delete process.env.PERMITIR_SENHA_PADRAO;
    try {
      await prisma.usuario.update({ where: { id: c.usuarios.corretor1.id }, data: { senhaHash: await bcrypt.hash("ntcrm123", 4) } });
      expect(await verificarCredenciais(email, "ntcrm123")).toMatchObject({ deveTrocarSenha: true });
      const u = await prisma.usuario.findUniqueOrThrow({ where: { id: c.usuarios.corretor1.id } });
      expect(u.deveTrocarSenha).toBe(true);
    } finally {
      if (anterior !== undefined) process.env.PERMITIR_SENHA_PADRAO = anterior;
    }
  });

  it("usuário desativado não entra", async () => {
    await prisma.usuario.update({ where: { id: c.usuarios.corretor1.id }, data: { ativo: false } });
    expect(await verificarCredenciais(email, SENHA)).toBeNull();
    await prisma.usuario.update({ where: { id: c.usuarios.corretor1.id }, data: { ativo: true } });
  });
});
