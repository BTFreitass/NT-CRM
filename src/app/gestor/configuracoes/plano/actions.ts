"use server";

import { revalidatePath } from "next/cache";
import { exigirContexto } from "@/lib/auth";
import { executar, type Resultado } from "@/lib/result";
import { alterarPlanoEmpresa, pagarFaturaSaaS, verificarInadimplenciaEmpresa } from "@/modules/saas/planos.service";

const ROTA = "/gestor/configuracoes/plano";

export async function alterarPlanoAction(codigoPlano: string): Promise<Resultado<undefined>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    await alterarPlanoEmpresa(ctx, codigoPlano);
    revalidatePath(ROTA);
    return undefined;
  });
}

export async function pagarFaturaAction(faturaId: string): Promise<Resultado<undefined>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    await pagarFaturaSaaS(ctx, faturaId);
    revalidatePath(ROTA);
    return undefined;
  });
}

export async function verificarInadimplenciaAction(): Promise<Resultado<{ vencidas: number }>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    const r = await verificarInadimplenciaEmpresa(ctx);
    revalidatePath(ROTA);
    return r;
  });
}
