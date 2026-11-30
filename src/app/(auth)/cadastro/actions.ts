"use server";

import { signIn } from "@/lib/auth";
import { executar, type Resultado } from "@/lib/result";
import { cadastrarNovaEmpresa } from "@/modules/saas/onboarding.service";

export async function cadastrarEmpresaAction(dados: unknown): Promise<Resultado<{ destino: string }>> {
  return executar(async () => {
    const d = dados as { email?: string; senha?: string };
    const criado = await cadastrarNovaEmpresa(dados);
    await signIn("credentials", {
      email: criado.email,
      senha: d.senha ?? "",
      codigoTotp: "",
      redirect: false,
    });
    return { destino: "/gestor" };
  });
}
