"use server";

import { revalidatePath } from "next/cache";
import { exigirContexto } from "@/lib/auth";
import { executar, type Resultado } from "@/lib/result";
import { importarLeadsCsv } from "@/modules/importacao/importacao.service";

export async function importarLeadsCsvAction(
  dados: unknown,
): Promise<Resultado<{ importados: number; pessoasReaproveitadas: number; erros: { linha: number; motivo: string }[] }>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    const r = await importarLeadsCsv(ctx, dados);
    revalidatePath("/gestor/leads");
    revalidatePath("/gestor/leads/importar");
    return r;
  });
}
