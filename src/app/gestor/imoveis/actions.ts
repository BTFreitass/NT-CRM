"use server";

import { revalidatePath } from "next/cache";
import type { StatusImovelAvulso } from "@/generated/prisma/enums";
import { contextoAtual } from "@/lib/auth";
import { ErroNegocio, executar, type Resultado } from "@/lib/result";
import { alterarStatusImovel, criarImovelAvulso } from "@/modules/imoveis/imoveis.service";

function revalidar() {
  revalidatePath("/gestor/imoveis");
  revalidatePath("/corretor/imoveis");
  revalidatePath("/imobiliaria/imoveis");
}

export async function criarImovelAvulsoAction(dados: unknown): Promise<Resultado<{ id: string }>> {
  return executar(async () => {
    const ctx = await contextoAtual();
    if (!ctx) throw new ErroNegocio("Sessão expirada.");
    const im = await criarImovelAvulso(ctx, dados);
    revalidar();
    return { id: im.id };
  });
}

export async function alterarStatusImovelAction(id: string, status: StatusImovelAvulso): Promise<Resultado<undefined>> {
  return executar(async () => {
    const ctx = await contextoAtual();
    if (!ctx) throw new ErroNegocio("Sessão expirada.");
    await alterarStatusImovel(ctx, id, status);
    revalidar();
    return undefined;
  });
}
