"use server";

import type { Perfil } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { executar, type Resultado } from "@/lib/result";
import { enviarMensagem, mensagensParaChat, type EntidadeChat } from "@/modules/mensagens/mensagens.service";

export type MensagemChat = { id: string; texto: string; autor: string; autorId: string; perfil: string; criadoEm: string };

export async function enviarMensagemAction(perfil: Perfil, entidade: EntidadeChat, id: string, texto: string): Promise<Resultado<undefined>> {
  return executar(async () => {
    await enviarMensagem(await exigirContexto(perfil), entidade, id, texto);
    return undefined;
  });
}

export async function listarMensagensAction(perfil: Perfil, entidade: EntidadeChat, id: string): Promise<Resultado<MensagemChat[]>> {
  return executar(async () => mensagensParaChat(await exigirContexto(perfil), entidade, id));
}
