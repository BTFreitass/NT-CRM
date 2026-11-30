import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { resumoPdv } from "@/modules/pdv/pdv.service";
import { PainelPdv } from "@/components/pdv/PainelPdv";
import { serializarResumoPdv } from "@/components/pdv/serializar";

export const metadata: Metadata = { title: "Recepção · PDV" };

export default async function RecepcaoPdvPage() {
  const ctx = await exigirContexto("PDV");
  const resumo = await resumoPdv(ctx);
  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Recepção do estande</h1>
        <p className="text-sm text-muted-foreground">Cadastro rápido de visitantes e histórico do dia.</p>
      </div>
      <PainelPdv resumo={serializarResumoPdv(resumo)} modo="recepcao" />
    </div>
  );
}
