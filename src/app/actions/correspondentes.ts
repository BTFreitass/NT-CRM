"use server";

import { revalidatePath } from "next/cache";
import { exigirContexto } from "@/lib/auth";
import { executar, type Resultado } from "@/lib/result";
import { salvarCorrespondente } from "@/modules/correspondentes/correspondentes.service";

export async function salvarCorrespondenteAction(id: string | null, dados: unknown): Promise<Resultado<string>> {
  return executar(async () => {
    const r = await salvarCorrespondente(await exigirContexto("GESTOR"), id, dados);
    revalidatePath("/gestor/correspondentes");
    return r;
  });
}
