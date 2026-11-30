"use server";

import { revalidatePath } from "next/cache";
import type { Perfil } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { executar, type Resultado } from "@/lib/result";
import { informarNotaFiscal, pagarEmLote, salvarRegra } from "@/modules/comissoes/comissoes.service";

export async function salvarRegraAction(id: string | null, dados: unknown): Promise<Resultado<string>> {
  return executar(async () => {
    const r = await salvarRegra(await exigirContexto("GESTOR"), id, dados);
    revalidatePath("/gestor/comissoes/regras");
    return r;
  });
}
export async function informarNotaFiscalAction(perfil: Perfil, id: string, numero: string): Promise<Resultado<undefined>> {
  return executar(async () => {
    await informarNotaFiscal(await exigirContexto(perfil), id, numero);
    revalidatePath("/", "layout");
    return undefined;
  });
}
export async function pagarEmLoteAction(ids: string[], descricao: string, data: string) {
  return executar(async () => {
    const r = await pagarEmLote(await exigirContexto("GESTOR"), ids, descricao, data);
    revalidatePath("/", "layout");
    return r;
  });
}
