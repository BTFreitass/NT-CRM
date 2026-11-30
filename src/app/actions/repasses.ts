"use server";

import { revalidatePath } from "next/cache";
import type { Perfil } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { executar, type Resultado } from "@/lib/result";
import { atualizarRepasse, iniciarRepasse } from "@/modules/repasses/repasses.service";

export async function atualizarRepasseAction(perfil: Perfil, id: string, dados: unknown): Promise<Resultado<undefined>> {
  return executar(async () => {
    await atualizarRepasse(await exigirContexto(perfil), id, dados);
    revalidatePath("/", "layout");
    return undefined;
  });
}
export async function iniciarRepasseAction(perfil: Perfil, reservaId: string): Promise<Resultado<string>> {
  return executar(async () => {
    const id = await iniciarRepasse(await exigirContexto(perfil), reservaId);
    revalidatePath("/", "layout");
    return id;
  });
}
