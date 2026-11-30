"use server";

import { headers } from "next/headers";
import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";
import { PAINEIS } from "@/lib/paineis";
import { loginSchema, recuperarSchema, redefinirSchema } from "@/modules/auth/auth.schema";
import { redefinirSenha, solicitarRecuperacao, verificarCredenciais } from "@/modules/auth/auth.service";
import { executar, falha, type Resultado } from "@/lib/result";

/** Faz login e devolve para onde o usuário deve ir. */
export async function loginAction(dados: unknown, voltar?: string): Promise<Resultado<{ destino: string }>> {
  const parsed = loginSchema.safeParse(dados);
  if (!parsed.success) return falha(parsed.error.issues[0].message);
  const usuario = await verificarCredenciais(parsed.data.email, parsed.data.senha);
  if (!usuario) return falha("E-mail ou senha incorretos.");
  try {
    await signIn("credentials", { email: parsed.data.email, senha: parsed.data.senha, redirect: false });
  } catch (e) {
    if (e instanceof AuthError) return falha("E-mail ou senha incorretos.");
    throw e;
  }
  if (usuario.perfis.length === 0) return falha("Seu usuário ainda não tem nenhum perfil de acesso.");
  if (usuario.perfis.length > 1) return { ok: true, data: { destino: "/escolher-painel" } };
  const rota = PAINEIS[usuario.perfis[0]].rota;
  const destino = voltar && voltar.startsWith(rota) ? voltar : rota;
  return { ok: true, data: { destino } };
}

export async function recuperarSenhaAction(dados: unknown): Promise<Resultado<undefined>> {
  return executar(async () => {
    const { email } = recuperarSchema.parse(dados);
    const h = await headers();
    const base = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
    await solicitarRecuperacao(email, base);
    return undefined;
  });
}

export async function redefinirSenhaAction(dados: unknown): Promise<Resultado<undefined>> {
  return executar(async () => {
    const d = redefinirSchema.parse(dados);
    await redefinirSenha(d.token, d.senha);
    return undefined;
  });
}
