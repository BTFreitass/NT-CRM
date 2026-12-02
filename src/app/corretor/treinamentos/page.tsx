import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarTreinamentos } from "@/modules/operacional/operacional.service";
import { PainelTreinamentos } from "@/components/operacional/PainelTreinamentos";

export const metadata: Metadata = { title: "Academia & Treinamentos · Corretor" };

export default async function CorretorTreinamentosPage() {
  const ctx = await exigirContexto("CORRETOR");
  const videos = await listarTreinamentos(ctx);
  return <PainelTreinamentos podeCadastrar={false} videos={videos} />;
}
