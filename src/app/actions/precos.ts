"use server";

import { revalidatePath } from "next/cache";
import { exigirContexto } from "@/lib/auth";
import { executar, type Resultado } from "@/lib/result";
import { aplicarPrecoEmLote, definirPrecos, novaVersaoComReajuste, salvarTabela } from "@/modules/precos/precos.service";

async function gestor<T>(fn: (ctx: Awaited<ReturnType<typeof exigirContexto>>) => Promise<T>): Promise<Resultado<T>> {
  return executar(async () => {
    const r = await fn(await exigirContexto("GESTOR"));
    revalidatePath("/", "layout");
    return r;
  });
}

export async function salvarTabelaAction(id: string | null, dados: unknown) {
  return gestor((ctx) => salvarTabela(ctx, id, dados));
}
export async function definirPrecosAction(tabelaId: string, itens: unknown) {
  return gestor((ctx) => definirPrecos(ctx, tabelaId, itens));
}
export async function precoEmLoteAction(tabelaId: string, dados: unknown) {
  return gestor((ctx) => aplicarPrecoEmLote(ctx, tabelaId, dados));
}
export async function reajusteAction(tabelaId: string, dados: unknown) {
  return gestor((ctx) => novaVersaoComReajuste(ctx, tabelaId, dados));
}
