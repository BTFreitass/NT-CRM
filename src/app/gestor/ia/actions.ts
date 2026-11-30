"use server";

import { revalidatePath } from "next/cache";
import { exigirContexto } from "@/lib/auth";
import { executar, type Resultado } from "@/lib/result";
import { analisarAtendimentoLeadIA, lerDocumentoIA } from "@/modules/ia/ia.service";
import type { DadosDocumentoIA, QualificacaoLeadIA } from "@/modules/ia/ia.extrator";

export async function qualificarLeadIaAction(
  mensagem: string,
): Promise<Resultado<{ provedor: string; resultado: QualificacaoLeadIA }>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    const r = await analisarAtendimentoLeadIA(ctx, mensagem);
    revalidatePath("/gestor/ia");
    return r;
  });
}

export async function lerDocumentoIaAction(
  texto: string,
): Promise<Resultado<{ provedor: string; resultado: DadosDocumentoIA }>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    const r = await lerDocumentoIA(ctx, texto);
    revalidatePath("/gestor/ia");
    return r;
  });
}
