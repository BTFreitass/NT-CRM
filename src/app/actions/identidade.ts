"use server";

import { revalidatePath } from "next/cache";
import { exigirContexto } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { executar, type Resultado } from "@/lib/result";

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

export async function salvarIdentidadeAction(dados: {
  nome: string;
  logoUrl?: string;
  corPrimaria?: string;
}): Promise<Resultado<undefined>> {
  return executar(async () => {
    const ctx = await exigirContexto("GESTOR");
    const nome = dados.nome.trim();
    if (nome.length < 2) throw new Error("Informe o nome comercial da empresa.");

    const logoLimpa = dados.logoUrl?.trim() || null;
    if (logoLimpa && !/^https?:\/\//i.test(logoLimpa) && !logoLimpa.startsWith("/")) {
      throw new Error("A URL da logo deve começar com https:// ou /.");
    }

    const corLimpa = dados.corPrimaria?.trim() || null;
    if (corLimpa && !HEX_RE.test(corLimpa)) {
      throw new Error("Informe uma cor válida em formato hexadecimal (ex.: #e3261c).");
    }

    await prisma.empresa.update({
      where: { id: ctx.empresaId },
      data: {
        nome,
        logoUrl: logoLimpa,
        corPrimaria: corLimpa,
      },
    });

    revalidatePath("/", "layout");
    return undefined;
  });
}
