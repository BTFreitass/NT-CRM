import { exigirContexto } from "@/lib/auth";
import { listarCorrespondentes } from "@/modules/correspondentes/correspondentes.service";
import { opcoesEmpreendimentos } from "@/modules/empreendimentos/empreendimentos.service";
import { EditorCorrespondentes } from "@/components/correspondente/EditorCorrespondentes";

export const metadata = { title: "Correspondentes" };

export default async function Page() {
  const ctx = await exigirContexto("GESTOR");
  const [lista, emps] = await Promise.all([listarCorrespondentes(ctx), opcoesEmpreendimentos(ctx)]);
  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Correspondentes bancários</h1>
        <p className="text-sm text-muted-foreground">Empresas que analisam crédito e conduzem o repasse. Os usuários de cada uma são criados em Usuários (perfil Correspondente).</p>
      </div>
      <EditorCorrespondentes
        empreendimentos={emps}
        itens={lista.map((c) => ({
          id: c.id,
          razaoSocial: c.razaoSocial,
          cnpj: c.cnpj,
          bancos: c.bancos.join(", "),
          ativo: c.ativo,
          empreendimentoIds: c.empreendimentos.map((e) => e.empreendimentoId),
          usuarios: c._count.usuarios,
          preCadastros: c._count.preCadastros,
          repasses: c._count.repasses,
        }))}
      />
    </div>
  );
}
