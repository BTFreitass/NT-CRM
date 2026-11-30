import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { resumoPdv } from "@/modules/pdv/pdv.service";
import { PainelPdv } from "@/components/pdv/PainelPdv";
import { serializarResumoPdv } from "@/components/pdv/serializar";

export const metadata: Metadata = { title: "Corretor da vez · PDV" };

export default async function CorretorDaVezPage() {
  const ctx = await exigirContexto("PDV");
  const resumo = await resumoPdv(ctx);
  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Corretor da vez e plantão</h1>
        <p className="text-sm text-muted-foreground">Check-in de plantonistas, pausas e rotação da fila.</p>
      </div>
      <PainelPdv resumo={serializarResumoPdv(resumo)} modo="plantao" />
    </div>
  );
}
