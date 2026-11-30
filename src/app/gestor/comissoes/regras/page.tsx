import Link from "next/link";
import { exigirContexto } from "@/lib/auth";
import { listarRegras } from "@/modules/comissoes/comissoes.service";
import { opcoesEmpreendimentos } from "@/modules/empreendimentos/empreendimentos.service";
import { listarImobiliarias } from "@/modules/imobiliarias/imobiliarias.service";
import { listarCorretores } from "@/modules/leads/leads.service";
import { EditorRegras } from "@/components/comissoes/EditorRegras";

export const metadata = { title: "Regras de comissão" };

export default async function Page() {
  const ctx = await exigirContexto("GESTOR");
  const [regras, emps, imobs, corretores] = await Promise.all([listarRegras(ctx), opcoesEmpreendimentos(ctx), listarImobiliarias(ctx), listarCorretores(ctx)]);
  return (
    <div className="grid gap-4">
      <div>
        <Link href="/gestor/comissoes" className="text-sm text-muted-foreground hover:underline">
          ← Comissões
        </Link>
        <h1 className="text-2xl font-semibold">Regras de comissão</h1>
        <p className="text-sm text-muted-foreground">
          Na venda, vale a regra mais específica: corretor &gt; imobiliária &gt; empreendimento &gt; geral. Os percentuais são sobre o valor da venda.
        </p>
      </div>
      <EditorRegras
        empreendimentos={emps}
        imobiliarias={imobs.map((i) => ({ id: i.id, nome: i.nomeFantasia }))}
        corretores={corretores.map((c) => ({ id: c.id, nome: c.nome }))}
        regras={regras.map((r) => ({
          id: r.id,
          nome: r.nome,
          empreendimentoId: r.empreendimentoId ?? "",
          imobiliariaId: r.imobiliariaId ?? "",
          corretorId: r.corretorId ?? "",
          percentualImobiliaria: String(Number(r.percentualImobiliaria)).replace(".", ","),
          percentualCorretor: String(Number(r.percentualCorretor)).replace(".", ","),
          ativa: r.ativa,
          escopo: [r.empreendimento?.nome, r.imobiliaria?.nomeFantasia, r.corretor?.nome].filter(Boolean).join(" · ") || "Geral (todas as vendas)",
          usos: r._count.comissoes,
        }))}
      />
    </div>
  );
}
