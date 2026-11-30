"use server";

import { revalidatePath } from "next/cache";
import type { TipoIntegracao } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { executar, type Resultado } from "@/lib/result";
import { salvarIntegracao, testarIntegracao } from "@/modules/integracoes/integracoes.service";

const ROTA = "/gestor/configuracoes/integracoes";

export async function salvarIntegracaoAction(dados: unknown): Promise<Resultado<undefined>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    await salvarIntegracao(ctx, dados);
    revalidatePath(ROTA);
    return undefined;
  });
}

export async function testarIntegracaoAction(tipo: TipoIntegracao, destino: string): Promise<Resultado<{ detalhes: string }>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    const r = await testarIntegracao(ctx, tipo, destino);
    revalidatePath(ROTA);
    return { detalhes: r.detalhes };
  });
}
