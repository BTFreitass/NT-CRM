import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarConversasInbox } from "@/modules/mensagens/mensagens.service";
import { CentralMensagens } from "@/components/mensagens/CentralMensagens";

export const metadata: Metadata = { title: "Central de Mensagens" };

export default async function GestorMensagensPage() {
  const ctx = await exigirContexto("GESTOR");
  const conversas = await listarConversasInbox(ctx);
  return <CentralMensagens perfil="GESTOR" base="/gestor" usuarioId={ctx.usuarioId} conversas={conversas} />;
}
