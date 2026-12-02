import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarIndices } from "@/modules/operacional/operacional.service";
import { PainelIndices } from "@/components/operacional/PainelIndices";

export const metadata: Metadata = { title: "Índices de Reajuste" };

export default async function GestorIndicesPage() {
  const ctx = await exigirContexto("GESTOR");
  const indices = await listarIndices(ctx);
  return (
    <PainelIndices
      indices={indices.map((i) => ({
        id: i.id,
        sigla: i.sigla,
        competencia: i.competencia,
        percentual: Number(i.percentual),
      }))}
    />
  );
}
