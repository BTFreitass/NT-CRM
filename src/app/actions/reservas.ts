"use server";

import { revalidatePath } from "next/cache";
import type { Perfil } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { executar, type Resultado } from "@/lib/result";
import { aprovarReserva, atualizarCondicao, criarReserva, marcarContratoAssinado, prorrogarValidade } from "@/modules/reservas/reservas.service";
import { cederDireitos, distratarVenda } from "@/modules/reservas/reservas.posvenda";

async function comPerfil<T>(perfil: Perfil, fn: (ctx: Awaited<ReturnType<typeof exigirContexto>>) => Promise<T>): Promise<Resultado<T>> {
  return executar(async () => {
    const r = await fn(await exigirContexto(perfil));
    revalidatePath("/", "layout");
    return r;
  });
}

export async function criarReservaAction(perfil: Perfil, dados: unknown) {
  return comPerfil(perfil, (ctx) => criarReserva(ctx, dados));
}
export async function aprovarReservaAction(perfil: Perfil, id: string) {
  return comPerfil(perfil, (ctx) => aprovarReserva(ctx, id));
}
export async function atualizarCondicaoAction(perfil: Perfil, id: string, dados: unknown) {
  return comPerfil(perfil, (ctx) => atualizarCondicao(ctx, id, dados));
}
export async function contratoAssinadoAction(perfil: Perfil, id: string, assinado: boolean) {
  return comPerfil(perfil, (ctx) => marcarContratoAssinado(ctx, id, assinado));
}
export async function prorrogarAction(perfil: Perfil, id: string, horas: number) {
  return comPerfil(perfil, (ctx) => prorrogarValidade(ctx, id, horas));
}
export async function distratoAction(perfil: Perfil, id: string, dados: unknown) {
  return comPerfil(perfil, (ctx) => distratarVenda(ctx, id, dados));
}
export async function cessaoAction(perfil: Perfil, id: string, dados: unknown) {
  return comPerfil(perfil, (ctx) => cederDireitos(ctx, id, dados));
}
