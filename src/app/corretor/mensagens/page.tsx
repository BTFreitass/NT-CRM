import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarConversasInbox } from "@/modules/mensagens/mensagens.service";
import { CentralMensagens } from "@/components/mensagens/CentralMensagens";

export const metadata: Metadata = { title: "Central de Mensagens · Corretor" };

export default async function CorretorMensagensPage() {
  const ctx = await exigirContexto("CORRETOR");
  const conversas = await listarConversasInbox(ctx);
  return <CentralMensagens perfil="CORRETOR" base="/corretor" usuarioId={ctx.usuarioId} conversas={conversas} />;
}
