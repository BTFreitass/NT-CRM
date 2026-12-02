"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { concluirAssinaturaPublica } from "@/modules/assinatura/assinatura.service";

export async function assinarDocumentoAction(
  token: string,
  dados: { cpfConfirmado: string; assinaturaImagem: string },
) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "desconhecido";
  const userAgent = h.get("user-agent") || "desconhecido";
  const res = await concluirAssinaturaPublica(token, { ...dados, ip, userAgent });
  if (res.ok) revalidatePath(`/assinar/${token}`);
  return res;
}
