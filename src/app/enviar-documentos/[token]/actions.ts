"use server";

import { revalidatePath } from "next/cache";
import { registrarDocumentoPublico } from "@/modules/documentos/envio-publico.service";

export async function enviarDocumentoPublicoAction(
  token: string,
  dados: { tipo: string; nomeArquivo: string; url: string; mimeType?: string; tamanho?: number },
) {
  const res = await registrarDocumentoPublico(token, dados);
  if (res.ok) revalidatePath(`/enviar-documentos/${token}`);
  return res;
}
