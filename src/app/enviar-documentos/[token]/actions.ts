"use server";

import { revalidatePath } from "next/cache";
import type { CategoriaDocumento } from "@/modules/documentos/catalogo-pf-pj";
import { registrarDocumentoPublico } from "@/modules/documentos/envio-publico.service";

export async function enviarDocumentoPublicoAction(
  token: string,
  dados: { tipo: string; categoriaPessoa?: CategoriaDocumento; nomeArquivo: string; url: string; mimeType?: string; tamanho?: number },
) {
  const res = await registrarDocumentoPublico(token, dados);
  if (res.ok) revalidatePath(`/enviar-documentos/${token}`);
  return res;
}
