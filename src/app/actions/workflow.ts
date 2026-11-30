"use server";

import { revalidatePath } from "next/cache";
import type { Perfil, Processo } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { executar, type Resultado } from "@/lib/result";
import { PAINEIS } from "@/lib/paineis";
import {
  atualizarSituacao,
  criarSituacao,
  excluirSituacao,
  mover,
  reordenarSituacoes,
} from "@/modules/workflow/workflow.service";
import type { SituacaoInput } from "@/modules/workflow/workflow.schema";

const revalidar = () => revalidatePath("/gestor/configuracoes/workflow");

export async function salvarSituacaoAction(id: string | null, dados: SituacaoInput): Promise<Resultado<undefined>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    if (id) await atualizarSituacao(ctx, id, dados);
    else await criarSituacao(ctx, dados);
    revalidar();
    return undefined;
  });
}

export async function reordenarSituacoesAction(processo: Processo, ids: string[]): Promise<Resultado<undefined>> {
  return executar(async () => {
    await reordenarSituacoes(await exigirContexto("GESTOR"), processo, ids);
    revalidar();
    return undefined;
  });
}

export async function excluirSituacaoAction(id: string): Promise<Resultado<undefined>> {
  return executar(async () => {
    await excluirSituacao(await exigirContexto("GESTOR"), id);
    revalidar();
    return undefined;
  });
}

/** Move um lead de situação (kanban, ficha). */
export async function moverLeadAction(perfil: Perfil, leadId: string, situacaoId: string): Promise<Resultado<undefined>> {
  return executar(async () => {
    await mover(await exigirContexto(perfil), "Lead", leadId, situacaoId);
    revalidatePath(PAINEIS[perfil].rota, "layout");
    return undefined;
  });
}
