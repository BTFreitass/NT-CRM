"use server";

import { revalidatePath } from "next/cache";
import type { Perfil } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { executar, type Resultado } from "@/lib/result";
import { salvarUsuario, trocarSenha } from "@/modules/usuarios/usuarios.service";

export async function salvarUsuarioAction(perfil: Perfil, id: string | null, dados: unknown): Promise<Resultado<string>> {
  return executar(async () => {
    const r = await salvarUsuario(await exigirContexto(perfil), id, dados);
    revalidatePath("/", "layout");
    return r;
  });
}

export async function trocarSenhaAction(perfil: Perfil, dados: unknown): Promise<Resultado<undefined>> {
  return executar(async () => {
    await trocarSenha(await exigirContexto(perfil), dados);
    return undefined;
  });
}
