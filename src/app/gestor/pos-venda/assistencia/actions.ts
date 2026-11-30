"use server";

import { revalidatePath } from "next/cache";
import { exigirContexto } from "@/lib/auth";
import { executar, type Resultado } from "@/lib/result";
import { atualizarChamado } from "@/modules/posvenda/assistencia.service";

export async function atualizarChamadoAction(chamadoId: string, dados: unknown): Promise<Resultado<undefined>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    await atualizarChamado(ctx, chamadoId, dados);
    revalidatePath("/gestor/pos-venda/assistencia");
    return undefined;
  });
}
