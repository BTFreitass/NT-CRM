import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarTreinamentos } from "@/modules/operacional/operacional.service";
import { PainelTreinamentos } from "@/components/operacional/PainelTreinamentos";

export const metadata: Metadata = { title: "Academia & Treinamentos" };

export default async function GestorTreinamentosPage() {
  const ctx = await exigirContexto("GESTOR");
  const videos = await listarTreinamentos(ctx);
  return <PainelTreinamentos podeCadastrar videos={videos} />;
}
