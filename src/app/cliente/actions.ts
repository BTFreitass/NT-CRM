"use server";

import { revalidatePath } from "next/cache";
import { exigirContexto } from "@/lib/auth";
import { executar, type Resultado } from "@/lib/result";
import { abrirChamado, responderPesquisa } from "@/modules/posvenda/assistencia.service";

export async function abrirChamadoClienteAction(dados: unknown): Promise<Resultado<{ protocolo: string }>> {
  return executar(async () => {
    const ctx = await exigirContexto("CLIENTE");
    const c = await abrirChamado(ctx, dados);
    revalidatePath("/cliente");
    revalidatePath("/cliente/chamados");
    return { protocolo: c.protocolo };
  });
}

export async function responderPesquisaClienteAction(dados: unknown): Promise<Resultado<undefined>> {
  return executar(async () => {
    const ctx = await exigirContexto("CLIENTE");
    await responderPesquisa(ctx, dados);
    revalidatePath("/cliente");
    return undefined;
  });
}
