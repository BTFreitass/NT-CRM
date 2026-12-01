import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarConversasInbox } from "@/modules/mensagens/mensagens.service";
import { CentralMensagens } from "@/components/mensagens/CentralMensagens";

export const metadata: Metadata = { title: "Central de Mensagens · Imobiliária" };

export default async function ImobiliariaMensagensPage() {
  const ctx = await exigirContexto("IMOBILIARIA");
  const conversas = await listarConversasInbox(ctx);
  return <CentralMensagens perfil="IMOBILIARIA" base="/imobiliaria" usuarioId={ctx.usuarioId} conversas={conversas} />;
}
