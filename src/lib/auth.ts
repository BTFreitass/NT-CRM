import "server-only";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { z } from "zod";
import { authConfig } from "@/auth.config";
import type { Perfil } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { verificarCredenciais } from "@/modules/auth/auth.service";
import { PAINEIS } from "@/lib/paineis";
import type { Contexto } from "@/lib/scope";

const credenciaisSchema = z.object({
  email: z.string().email(),
  senha: z.string().min(1),
  codigoTotp: z.string().optional(),
});

const nextAuth = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: {}, senha: {}, codigoTotp: {} },
      async authorize(raw) {
        const parsed = credenciaisSchema.safeParse(raw);
        if (!parsed.success) return null;
        const u = await verificarCredenciais(parsed.data.email, parsed.data.senha, parsed.data.codigoTotp);
        if (!u || u.exigeTotp) return null;
        return {
          id: u.id,
          name: u.nome,
          email: u.email,
          empresaId: u.empresaId,
          perfis: u.perfis,
          imobiliariaId: u.imobiliariaId,
          correspondenteId: u.correspondenteId,
          superAdmin: u.superAdmin,
        };
      },
    }),
  ],
});

export const { handlers, signIn, signOut, unstable_update } = nextAuth;

/**
 * Sessão atual. Marca a renderização como dinâmica antes de tocar no Auth.js
 * (exigência do Cache Components do Next 16).
 */
export async function auth() {
  await connection();
  return nextAuth.auth();
}

/**
 * Garante sessão com o perfil exigido e devolve o Contexto para os services.
 * Sem sessão → /login. Sem o perfil → /escolher-painel.
 * Usuários com perfil GESTOR (administrador) podem acessar qualquer um dos 6 painéis.
 */
export async function exigirContexto(perfil: Perfil): Promise<Contexto & { nome: string; email: string }> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const u = session.user;
  const ehAdmin = u.perfis.includes("GESTOR");
  if (!u.perfis.includes(perfil) && !ehAdmin) redirect("/escolher-painel");

  let imobiliariaId = u.imobiliariaId;
  let correspondenteId = u.correspondenteId;

  // Quando o administrador visualiza o painel de Imobiliária ou Correspondente sem vínculo próprio,
  // assume a primeira imobiliária/correspondente ativa da empresa para pré-visualização real.
  if (ehAdmin && perfil === "IMOBILIARIA" && !imobiliariaId) {
    const imob = await prisma.imobiliaria.findFirst({
      where: { empresaId: u.empresaId, ativa: true },
      select: { id: true },
      orderBy: { criadoEm: "asc" },
    });
    imobiliariaId = imob?.id ?? null;
  }
  if (ehAdmin && perfil === "CORRESPONDENTE" && !correspondenteId) {
    const corr = await prisma.correspondente.findFirst({
      where: { empresaId: u.empresaId, ativo: true },
      select: { id: true },
      orderBy: { criadoEm: "asc" },
    });
    correspondenteId = corr?.id ?? null;
  }

  return {
    usuarioId: u.id,
    empresaId: u.empresaId,
    perfil,
    imobiliariaId,
    correspondenteId,
    nome: u.name,
    email: u.email,
  };
}

/** Contexto do perfil ativo (para server actions compartilhadas entre painéis). */
export async function contextoAtual(): Promise<Contexto | null> {
  const session = await auth();
  const u = session?.user;
  if (!u?.id || !u.perfilAtivo) return null;
  return {
    usuarioId: u.id,
    empresaId: u.empresaId,
    perfil: u.perfilAtivo,
    imobiliariaId: u.imobiliariaId,
    correspondenteId: u.correspondenteId,
  };
}

export function rotaDoPerfil(perfil: Perfil) {
  return PAINEIS[perfil].rota;
}
