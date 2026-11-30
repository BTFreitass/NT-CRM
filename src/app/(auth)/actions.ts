"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { AuthError } from "next-auth";
import { auth, signIn } from "@/lib/auth";
import { PAINEIS } from "@/lib/paineis";
import { loginSchema, recuperarSchema, redefinirSchema } from "@/modules/auth/auth.schema";
import {
  confirmarAtivacaoTotp,
  desativarTotp,
  iniciarConfiguracaoTotp,
  redefinirSenha,
  solicitarRecuperacao,
  verificarCredenciais,
} from "@/modules/auth/auth.service";
import { ErroNegocio, executar, falha, type Resultado } from "@/lib/result";

/** Faz login e devolve para onde o usuário deve ir (ou solicita o código 2FA). */
export async function loginAction(
  dados: unknown,
  voltar?: string,
): Promise<Resultado<{ destino?: string; exigeTotp?: boolean }>> {
  const parsed = loginSchema.safeParse(dados);
  if (!parsed.success) return falha(parsed.error.issues[0].message);
  const usuario = await verificarCredenciais(parsed.data.email, parsed.data.senha, parsed.data.codigoTotp);
  if (!usuario) return falha(parsed.data.codigoTotp ? "Código de autenticação inválido." : "E-mail ou senha incorretos.");
  if (usuario.exigeTotp) return { ok: true, data: { exigeTotp: true } };
  try {
    await signIn("credentials", {
      email: parsed.data.email,
      senha: parsed.data.senha,
      codigoTotp: parsed.data.codigoTotp ?? "",
      redirect: false,
    });
  } catch (e) {
    if (e instanceof AuthError) return falha("E-mail, senha ou código 2FA incorretos.");
    throw e;
  }
  if (usuario.superAdmin) return { ok: true, data: { destino: "/super-admin" } };
  if (usuario.perfis.length === 0) return falha("Seu usuário ainda não tem nenhum perfil de acesso.");
  if (usuario.perfis.length > 1) return { ok: true, data: { destino: "/escolher-painel" } };
  const rota = PAINEIS[usuario.perfis[0]].rota;
  const destino = voltar && voltar.startsWith(rota) ? voltar : rota;
  return { ok: true, data: { destino } };
}

export async function iniciar2faAction(): Promise<Resultado<{ segredo: string; uri: string }>> {
  return executar(async () => {
    const session = await auth();
    if (!session?.user?.id) throw new ErroNegocio("Sessão expirada.");
    return iniciarConfiguracaoTotp(session.user.id);
  });
}

export async function confirmar2faAction(codigo: string): Promise<Resultado<{ codigosBackup: string[] }>> {
  return executar(async () => {
    const session = await auth();
    if (!session?.user?.id) throw new ErroNegocio("Sessão expirada.");
    const r = await confirmarAtivacaoTotp(session.user.id, codigo);
    revalidatePath("/", "layout");
    return r;
  });
}

export async function desativar2faAction(senhaAtual: string): Promise<Resultado<undefined>> {
  return executar(async () => {
    const session = await auth();
    if (!session?.user?.id) throw new ErroNegocio("Sessão expirada.");
    await desativarTotp(session.user.id, senhaAtual);
    revalidatePath("/", "layout");
    return undefined;
  });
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
