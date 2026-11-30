"use server";

import { revalidatePath } from "next/cache";
import type { Perfil, StatusContrato } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { executar, type Resultado } from "@/lib/result";
import { alterarStatusContrato, gerarContrato, salvarModelo } from "@/modules/contratos/contratos.service";

export async function gerarContratoAction(perfil: Perfil, reservaId: string, modeloId: string): Promise<Resultado<string>> {
  return executar(async () => {
    const id = await gerarContrato(await exigirContexto(perfil), reservaId, modeloId);
    revalidatePath("/", "layout");
    return id;
  });
}
export async function statusContratoAction(perfil: Perfil, id: string, status: StatusContrato): Promise<Resultado<undefined>> {
  return executar(async () => {
    await alterarStatusContrato(await exigirContexto(perfil), id, status);
    revalidatePath("/", "layout");
    return undefined;
  });
}
export async function salvarModeloAction(id: string | null, dados: unknown): Promise<Resultado<string>> {
  return executar(async () => {
    const r = await salvarModelo(await exigirContexto("GESTOR"), id, dados);
    revalidatePath("/gestor/contratos/modelos");
    return r;
  });
}
