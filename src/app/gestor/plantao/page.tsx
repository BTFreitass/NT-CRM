import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { resumoPdv } from "@/modules/pdv/pdv.service";
import { PainelPdv } from "@/components/pdv/PainelPdv";
import { serializarResumoPdv } from "@/components/pdv/serializar";

export const metadata: Metadata = { title: "Plantão / PDV" };

export default async function GestorPlantaoPage() {
  const ctx = await exigirContexto("GESTOR");
  const resumo = await resumoPdv(ctx);
  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Plantão e recepção (PDV)</h1>
        <p className="text-sm text-muted-foreground">Acompanhe o corretor da vez, check-ins ativos e visitantes do dia.</p>
      </div>
      <PainelPdv resumo={serializarResumoPdv(resumo)} modo="completo" />
    </div>
  );
}
