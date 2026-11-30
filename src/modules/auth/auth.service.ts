import "server-only";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { ErroNegocio } from "@/lib/result";

export async function hashSenha(senha: string) {
  return bcrypt.hash(senha, 10);
}

/** Valida e-mail/senha. Retorna o usuário com perfis ou null. */
export async function verificarCredenciais(email: string, senha: string) {
  const usuario = await prisma.usuario.findUnique({
    where: { email: email.trim().toLowerCase() },
    include: { perfis: true, empresa: { select: { ativa: true } } },
  });
  if (!usuario || !usuario.ativo || !usuario.empresa.ativa) return null;
  const confere = await bcrypt.compare(senha, usuario.senhaHash);
  if (!confere) return null;
  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    empresaId: usuario.empresaId,
    imobiliariaId: usuario.imobiliariaId,
    correspondenteId: usuario.correspondenteId,
    perfis: usuario.perfis.map((p) => p.perfil),
  };
}

const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");

/**
 * Gera token de recuperação (1h). Por enquanto o "e-mail" é um log no console.
 * Sempre responde igual, exista ou não o e-mail (não revela cadastro).
 */
export async function solicitarRecuperacao(email: string, baseUrl: string) {
  const usuario = await prisma.usuario.findUnique({ where: { email: email.trim().toLowerCase() } });
  if (!usuario || !usuario.ativo) return;
  const token = randomBytes(32).toString("hex");
  await prisma.tokenSenha.create({
    data: { usuarioId: usuario.id, tokenHash: hashToken(token), expiraEm: new Date(Date.now() + 3_600_000) },
  });
  const link = `${baseUrl}/redefinir-senha?token=${token}`;
  console.info(`[e-mail] Para: ${usuario.email} · Assunto: Redefinir senha do NT CRM · Link: ${link}`);
}

export async function redefinirSenha(token: string, novaSenha: string) {
  const registro = await prisma.tokenSenha.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!registro || registro.usadoEm || registro.expiraEm < new Date()) {
    throw new ErroNegocio("Link inválido ou expirado. Solicite um novo.");
  }
  const senhaHash = await hashSenha(novaSenha);
  await prisma.$transaction([
    prisma.usuario.update({ where: { id: registro.usuarioId }, data: { senhaHash } }),
    prisma.tokenSenha.update({ where: { id: registro.id }, data: { usadoEm: new Date() } }),
  ]);
}

export async function dadosDoUsuario(usuarioId: string) {
  return prisma.usuario.findUnique({
    where: { id: usuarioId },
    select: {
      id: true,
      nome: true,
      email: true,
      telefone: true,
      creci: true,
      empresa: { select: { nome: true } },
      imobiliaria: { select: { nomeFantasia: true } },
      perfis: { select: { perfil: true } },
    },
  });
}
