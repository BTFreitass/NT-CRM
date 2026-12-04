import type { Perfil } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { PAINEIS } from "@/lib/paineis";
import { opcoesLeads } from "@/modules/leads/leads.service";
import { empreendimentoOpcionalNoLead, escolheCorretorAoCriar } from "@/modules/leads/leads.policy";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormLead } from "./FormLead";

export async function NovoLead({ perfil }: { perfil: Perfil }) {
  const ctx = await exigirContexto(perfil);
  const opcoes = await opcoesLeads(ctx);
  return (
    <Card className="max-w-4xl">
      <CardHeader>
        <CardTitle>Novo lead</CardTitle>
      </CardHeader>
      <CardContent>
        <FormLead
          perfil={perfil}
          base={PAINEIS[perfil].rota}
          modo="novo"
          empreendimentos={opcoes.empreendimentos}
          corretores={escolheCorretorAoCriar(ctx) ? opcoes.corretores : undefined}
          empreendimentoOpcional={empreendimentoOpcionalNoLead(ctx)}
        />
      </CardContent>
    </Card>
  );
}
