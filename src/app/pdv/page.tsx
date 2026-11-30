import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { resumoPdv } from "@/modules/pdv/pdv.service";
import { PainelPdv } from "@/components/pdv/PainelPdv";
import { serializarResumoPdv } from "@/components/pdv/serializar";

export const metadata: Metadata = { title: "Ponto de Venda" };

export default async function PdvPage() {
  const ctx = await exigirContexto("PDV");
  const resumo = await resumoPdv(ctx);
  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Ponto de Venda</h1>
        <p className="text-sm text-muted-foreground">Recepção do estande, controle de plantão e corretor da vez.</p>
      </div>
      <PainelPdv resumo={serializarResumoPdv(resumo)} modo="completo" />
    </div>
  );
}
