"use server";

import { executar, type Resultado } from "@/lib/result";
import { registrarInteresseVitrine } from "@/modules/vitrine/vitrine.service";

export async function enviarInteresseVitrineAction(
  dados: unknown,
): Promise<Resultado<{ leadId: string; corretorNome: string | null }>> {
  return executar(async () => registrarInteresseVitrine(dados));
}
