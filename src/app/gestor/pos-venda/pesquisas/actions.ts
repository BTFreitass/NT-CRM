"use server";

import { revalidatePath } from "next/cache";
import type { TipoPesquisa } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { executar, type Resultado } from "@/lib/result";
import { criarPesquisa } from "@/modules/posvenda/assistencia.service";

export async function enviarPesquisaAction(reservaId: string, etapa: TipoPesquisa): Promise<Resultado<{ id: string }>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    const id = await criarPesquisa(ctx, reservaId, etapa);
    revalidatePath("/gestor/pos-venda/pesquisas");
    return { id };
  });
}
