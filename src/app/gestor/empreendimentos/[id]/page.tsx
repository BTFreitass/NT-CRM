import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirContexto } from "@/lib/auth";
import { formatarData } from "@/lib/format";
import { obterEmpreendimento } from "@/modules/empreendimentos/empreendimentos.service";
import { listarImobiliarias } from "@/modules/imobiliarias/imobiliarias.service";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormEmpreendimento } from "../FormEmpreendimento";
import { Estrutura } from "./Estrutura";

export const metadata = { title: "Empreendimento" };

export default async function EmpreendimentoPage({ params }: PageProps<"/gestor/empreendimentos/[id]">) {
  const { id } = await params;
  const ctx = await exigirContexto("GESTOR");
  const [e, imobs] = await Promise.all([obterEmpreendimento(ctx, id), listarImobiliarias(ctx)]);
  if (!e) notFound();
  const nomesImobs = imobs.filter((i) => e.imobiliarias.some((x) => x.imobiliariaId === i.id)).map((i) => i.nomeFantasia);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <Link href="/gestor/empreendimentos" className="text-sm text-muted-foreground hover:underline">
            ← Empreendimentos
          </Link>
          <h1 className="text-2xl font-semibold">{e.nome}</h1>
          <p className="text-sm text-muted-foreground">
            {e.cidade}/{e.uf} · {e.statusObra} · obra {e.percentualObra}% · entrega {formatarData(e.previsaoEntrega)}
          </p>
        </div>
        <div className="flex gap-2">
          <FormEmpreendimento
            atual={{
              id: e.id,
              nome: e.nome,
              cidade: e.cidade,
              uf: e.uf,
              endereco: e.endereco,
              statusObra: e.statusObra,
              percentualObra: e.percentualObra,
              previsaoEntrega: e.previsaoEntrega ? e.previsaoEntrega.toISOString().slice(0, 10) : "",
              descricao: e.descricao,
              ativo: e.ativo,
              imobiliariaIds: e.imobiliarias.map((i) => i.imobiliariaId),
            }}
            imobiliarias={imobs.map((i) => ({ id: i.id, nome: i.nomeFantasia }))}
          />
          <Button asChild size="sm">
            <Link href={`/gestor/disponibilidade?empreendimento=${e.id}`}>Ver espelho</Link>
          </Button>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Dados</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-1 text-sm">
          <p>
            <span className="text-muted-foreground">Endereço:</span> {e.endereco ?? "—"}
          </p>
          <p>
            <span className="text-muted-foreground">Imobiliárias associadas:</span> {nomesImobs.join(", ") || "nenhuma"}
          </p>
          {e.descricao && <p className="text-muted-foreground">{e.descricao}</p>}
        </CardContent>
      </Card>
      <Estrutura
        empreendimentoId={e.id}
        etapas={e.etapas.map((et) => ({ id: et.id, nome: et.nome, blocos: et.blocos.map((b) => ({ id: b.id, nome: b.nome, unidades: b._count.unidades })) }))}
      />
    </div>
  );
}
