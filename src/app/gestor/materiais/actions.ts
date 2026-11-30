"use server";

import { revalidatePath } from "next/cache";
import { exigirContexto } from "@/lib/auth";
import { executar, type Resultado } from "@/lib/result";
import {
  criarComunicado,
  criarMaterial,
  criarTemplateMensagem,
  excluirComunicado,
  excluirMaterial,
  excluirTemplateMensagem,
} from "@/modules/comercial/comercial.service";

function revalidar() {
  revalidatePath("/gestor/materiais");
  revalidatePath("/corretor/materiais");
  revalidatePath("/imobiliaria/materiais");
}

export async function criarMaterialAction(dados: unknown): Promise<Resultado<undefined>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    await criarMaterial(ctx, dados);
    revalidar();
    return undefined;
  });
}

export async function excluirMaterialAction(id: string): Promise<Resultado<undefined>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    await excluirMaterial(ctx, id);
    revalidar();
    return undefined;
  });
}

export async function criarComunicadoAction(dados: unknown): Promise<Resultado<undefined>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    await criarComunicado(ctx, dados);
    revalidar();
    return undefined;
  });
}

export async function excluirComunicadoAction(id: string): Promise<Resultado<undefined>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    await excluirComunicado(ctx, id);
    revalidar();
    return undefined;
  });
}

export async function criarTemplateAction(dados: unknown): Promise<Resultado<undefined>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    await criarTemplateMensagem(ctx, dados);
    revalidar();
    return undefined;
  });
}

export async function excluirTemplateAction(id: string): Promise<Resultado<undefined>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    await excluirTemplateMensagem(ctx, id);
    revalidar();
    return undefined;
  });
}
