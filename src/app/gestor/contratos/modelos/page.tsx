import { exigirContexto } from "@/lib/auth";
import { listarModelos } from "@/modules/contratos/contratos.service";
import { opcoesEmpreendimentos } from "@/modules/empreendimentos/empreendimentos.service";
import { VARIAVEIS_DISPONIVEIS } from "@/modules/contratos/contratos.render";
import { EditorModelos } from "@/components/contratos/EditorModelos";

export const metadata = { title: "Modelos de contrato" };

export default async function Page() {
  const ctx = await exigirContexto("GESTOR");
  const [modelos, emps] = await Promise.all([listarModelos(ctx), opcoesEmpreendimentos(ctx)]);
  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Modelos de contrato</h1>
        <p className="text-sm text-muted-foreground">Escreva o texto com variáveis entre chaves duplas. Na reserva, o contrato é gerado com os dados preenchidos.</p>
      </div>
      <EditorModelos
        empreendimentos={emps}
        variaveis={VARIAVEIS_DISPONIVEIS}
        modelos={modelos.map((m) => ({ id: m.id, nome: m.nome, conteudo: m.conteudo, empreendimentoId: m.empreendimentoId ?? "", ativo: m.ativo, empreendimento: m.empreendimento?.nome ?? null, usos: m._count.contratos }))}
      />
    </div>
  );
}
