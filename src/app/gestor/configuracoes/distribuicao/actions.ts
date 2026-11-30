"use server";

import { revalidatePath } from "next/cache";
import { exigirContexto } from "@/lib/auth";
import { executar, type Resultado } from "@/lib/result";
import { alternarMembroFila, excluirFila, salvarFila } from "@/modules/distribuicao/distribuicao.service";

const ROTA = "/gestor/configuracoes/distribuicao";

export async function salvarFilaAction(id: string | null, dados: unknown): Promise<Resultado<{ id: string }>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    const salvoId = await salvarFila(ctx, id, dados);
    revalidatePath(ROTA);
    return { id: salvoId };
  });
}

export async function alternarMembroFilaAction(filaId: string, corretorId: string, ativo: boolean): Promise<Resultado<undefined>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    await alternarMembroFila(ctx, filaId, corretorId, ativo);
    revalidatePath(ROTA);
    return undefined;
  });
}

export async function excluirFilaAction(id: string): Promise<Resultado<undefined>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    await excluirFila(ctx, id);
    revalidatePath(ROTA);
    return undefined;
  });
}
