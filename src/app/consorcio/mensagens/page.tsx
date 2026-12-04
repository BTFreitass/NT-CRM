import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarConversasInbox } from "@/modules/mensagens/mensagens.service";
import { CentralMensagens } from "@/components/mensagens/CentralMensagens";

export const metadata: Metadata = { title: "Central de Mensagens · Consórcio" };

export default async function ConsorcioMensagensPage() {
  const ctx = await exigirContexto("CONSORCIO");
  const conversas = await listarConversasInbox(ctx);
  return <CentralMensagens perfil="CONSORCIO" base="/consorcio" usuarioId={ctx.usuarioId} conversas={conversas} />;
}
