import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { opcoesEmpreendimentos } from "@/modules/empreendimentos/empreendimentos.service";
import { ImportadorLeads } from "./ImportadorLeads";

export const metadata: Metadata = { title: "Importar leads (CSV)" };

export default async function ImportarLeadsPage() {
  const ctx = await exigirContexto("GESTOR");
  const empreendimentos = await opcoesEmpreendimentos(ctx);

  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Importação de leads (planilha CSV)</h1>
        <p className="text-sm text-muted-foreground">
          Traga sua base de outro CRM ou planilhas Excel com deduplicação automática e distribuição na roleta.
        </p>
      </div>
      <ImportadorLeads empreendimentos={empreendimentos.map((e) => ({ id: e.id, nome: e.nome }))} />
    </div>
  );
}
