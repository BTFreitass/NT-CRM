import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarConversasInbox } from "@/modules/mensagens/mensagens.service";
import { CentralMensagens } from "@/components/mensagens/CentralMensagens";

export const metadata: Metadata = { title: "Central de Mensagens · Coordenador" };

export default async function CoordenadorMensagensPage() {
  const ctx = await exigirContexto("COORDENADOR");
  const conversas = await listarConversasInbox(ctx);
  return <CentralMensagens perfil="COORDENADOR" base="/coordenador" usuarioId={ctx.usuarioId} conversas={conversas} />;
}
