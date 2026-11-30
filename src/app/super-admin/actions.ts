"use server";

import { revalidatePath } from "next/cache";
import type { StatusAssinatura } from "@/generated/prisma/enums";
import { auth } from "@/lib/auth";
import { ErroNegocio, executar, type Resultado } from "@/lib/result";
import { atualizarEmpresaSuperAdmin } from "@/modules/saas/superadmin.service";

export async function atualizarEmpresaSaasAction(
  empresaId: string,
  dados: { plano?: string; ativa?: boolean; statusAssinatura?: StatusAssinatura; bloqueadaMotivo?: string | null },
): Promise<Resultado<undefined>> {
  return executar(async () => {
    const session = await auth();
    if (!session?.user?.id) throw new ErroNegocio("Sessão expirada.");
    await atualizarEmpresaSuperAdmin(session.user.id, empresaId, dados);
    revalidatePath("/super-admin");
    return undefined;
  });
}
