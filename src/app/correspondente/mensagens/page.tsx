import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarConversasInbox } from "@/modules/mensagens/mensagens.service";
import { CentralMensagens } from "@/components/mensagens/CentralMensagens";

export const metadata: Metadata = { title: "Central de Mensagens · Correspondente" };

export default async function CorrespondenteMensagensPage() {
  const ctx = await exigirContexto("CORRESPONDENTE");
  const conversas = await listarConversasInbox(ctx);
  return <CentralMensagens perfil="CORRESPONDENTE" base="/correspondente" usuarioId={ctx.usuarioId} conversas={conversas} />;
}
