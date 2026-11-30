import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirContexto } from "@/lib/auth";
import { formatarData } from "@/lib/format";
import { obterTabela } from "@/modules/precos/precos.service";
import { opcoesEmpreendimentos } from "@/modules/empreendimentos/empreendimentos.service";
import { FormTabela } from "@/components/precos/FormTabela";
import { EditorPrecos } from "@/components/precos/EditorPrecos";

export const metadata = { title: "Tabela de preço" };

export default async function Page({ params }: PageProps<"/gestor/tabelas-preco/[id]">) {
  const { id } = await params;
  const ctx = await exigirContexto("GESTOR");
  const [dados, emps] = await Promise.all([obterTabela(ctx, id), opcoesEmpreendimentos(ctx)]);
  if (!dados) notFound();
  const { tabela: t, unidades } = dados;
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <Link href="/gestor/tabelas-preco" className="text-sm text-muted-foreground hover:underline">
            ← Tabelas de preço
          </Link>
          <h1 className="text-2xl font-semibold">{t.nome}</h1>
          <p className="text-sm text-muted-foreground">
            {t.empreendimento.nome} · vigência {formatarData(t.vigenciaInicio)} {t.vigenciaFim ? `a ${formatarData(t.vigenciaFim)}` : "em diante"} · {t.indexador ?? "sem indexador"} · desconto máx.{" "}
            {Number(t.descontoMaximo).toLocaleString("pt-BR")}%
          </p>
        </div>
        <FormTabela
          empreendimentos={emps}
          atual={{
            id: t.id,
            empreendimentoId: t.empreendimentoId,
            nome: t.nome,
            vigenciaInicio: t.vigenciaInicio.toISOString().slice(0, 10),
            vigenciaFim: t.vigenciaFim ? t.vigenciaFim.toISOString().slice(0, 10) : "",
            indexador: t.indexador ?? "",
            descontoMaximo: String(Number(t.descontoMaximo)),
            ativa: t.ativa,
            series: t.series.map((s) => ({
              tipo: s.tipo,
              percentual: String(Number(s.percentual)),
              parcelas: String(s.parcelas),
              inicioMeses: String(s.inicioMeses),
              intervaloMeses: String(s.intervaloMeses),
            })),
          }}
        />
      </div>
      <EditorPrecos
        tabelaId={t.id}
        nomeTabela={t.nome}
        unidades={unidades.map((u) => ({
          id: u.id,
          numero: u.numero,
          tipologia: u.tipologia,
          blocoId: u.bloco.id,
          bloco: `${u.bloco.etapa.nome} · ${u.bloco.nome}`,
          situacao: u.situacao,
          valor: u.valor,
        }))}
      />
    </div>
  );
}
