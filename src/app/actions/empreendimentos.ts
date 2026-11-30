"use server";

import { revalidatePath } from "next/cache";
import { exigirContexto } from "@/lib/auth";
import { executar, type Resultado } from "@/lib/result";
import {
  atualizarUnidade,
  bloquearUnidade,
  criarBloco,
  criarEtapa,
  criarUnidadesEmLote,
  desbloquearUnidade,
  excluirBloco,
  excluirEtapa,
  excluirUnidade,
  salvarEmpreendimento,
} from "@/modules/empreendimentos/empreendimentos.service";
import { salvarImobiliaria } from "@/modules/imobiliarias/imobiliarias.service";

function revalidar() {
  revalidatePath("/", "layout");
}

async function gestor<T>(fn: (ctx: Awaited<ReturnType<typeof exigirContexto>>) => Promise<T>): Promise<Resultado<T>> {
  return executar(async () => {
    const r = await fn(await exigirContexto("GESTOR"));
    revalidar();
    return r;
  });
}

export async function salvarEmpreendimentoAction(id: string | null, dados: unknown) {
  return gestor(async (ctx) => (await salvarEmpreendimento(ctx, id, dados)).id);
}
export async function criarEtapaAction(empreendimentoId: string, nome: string) {
  return gestor(async (ctx) => void (await criarEtapa(ctx, empreendimentoId, { nome })));
}
export async function criarBlocoAction(etapaId: string, nome: string) {
  return gestor(async (ctx) => void (await criarBloco(ctx, etapaId, { nome })));
}
export async function criarLoteAction(dados: unknown) {
  return gestor((ctx) => criarUnidadesEmLote(ctx, dados));
}
export async function atualizarUnidadeAction(id: string, dados: unknown) {
  return gestor(async (ctx) => void (await atualizarUnidade(ctx, id, dados)));
}
export async function bloquearUnidadeAction(id: string, motivo: string) {
  return gestor((ctx) => bloquearUnidade(ctx, id, motivo));
}
export async function desbloquearUnidadeAction(id: string) {
  return gestor((ctx) => desbloquearUnidade(ctx, id));
}
export async function excluirUnidadeAction(id: string) {
  return gestor((ctx) => excluirUnidade(ctx, id));
}
export async function excluirBlocoAction(id: string) {
  return gestor((ctx) => excluirBloco(ctx, id));
}
export async function excluirEtapaAction(id: string) {
  return gestor((ctx) => excluirEtapa(ctx, id));
}
export async function salvarImobiliariaAction(id: string | null, dados: unknown) {
  return gestor(async (ctx) => void (await salvarImobiliaria(ctx, id, dados)));
}
