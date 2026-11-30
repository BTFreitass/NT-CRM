"use server";

import { revalidatePath } from "next/cache";
import { exigirContexto } from "@/lib/auth";
import { executar, type Resultado } from "@/lib/result";
import { processarVencimentos, type ResultadoVencimentos } from "@/modules/automacoes/vencimentos.service";
import { alternarWebhook, criarWebhook, excluirWebhook } from "@/modules/webhooks/webhooks.service";

const ROTA = "/gestor/configuracoes/webhooks";

export async function criarWebhookAction(dados: unknown): Promise<Resultado<{ id: string }>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    const w = await criarWebhook(ctx, dados);
    revalidatePath(ROTA);
    return { id: w.id };
  });
}

export async function alternarWebhookAction(id: string, ativo: boolean): Promise<Resultado<undefined>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    await alternarWebhook(ctx, id, ativo);
    revalidatePath(ROTA);
    return undefined;
  });
}

export async function excluirWebhookAction(id: string): Promise<Resultado<undefined>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    await excluirWebhook(ctx, id);
    revalidatePath(ROTA);
    return undefined;
  });
}

export async function executarVencimentosAction(): Promise<Resultado<ResultadoVencimentos>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    const r = await processarVencimentos({ empresaId: ctx.empresaId, usuarioExecutorId: ctx.usuarioId });
    revalidatePath(ROTA);
    return r;
  });
}
