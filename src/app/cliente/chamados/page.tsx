import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { formatarData } from "@/lib/format";
import { resumoPortalCliente } from "@/modules/posvenda/portal.service";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FormAbrirChamado } from "@/components/cliente/AcoesCliente";

export const metadata: Metadata = { title: "Assistência técnica · Portal do Cliente" };

export default async function ClienteChamadosPage() {
  const ctx = await exigirContexto("CLIENTE");
  const dados = await resumoPortalCliente(ctx);

  const unidades = dados.reservas.map((r) => ({
    reservaId: r.id,
    label: `${r.unidade.bloco.etapa.empreendimento.nome} · ${r.unidade.bloco.nome} · Unid. ${r.unidade.numero}`,
  }));

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card className="lg:col-span-5 h-fit">
        <CardHeader>
          <CardTitle className="text-base">Abrir chamado de assistência</CardTitle>
          <CardDescription>Relate ocorrências na sua unidade para agendamento de vistoria e reparo.</CardDescription>
        </CardHeader>
        <CardContent>
          <FormAbrirChamado unidades={unidades} />
        </CardContent>
      </Card>

      <div className="grid gap-3 lg:col-span-7 content-start">
        <h2 className="text-lg font-semibold">Meus chamados ({dados.chamados.length})</h2>
        {dados.chamados.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">Nenhum chamado aberto ainda.</CardContent>
          </Card>
        ) : (
          dados.chamados.map((c) => (
            <Card key={c.id}>
              <CardContent className="grid gap-2 py-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">
                    <span className="font-mono text-xs text-muted-foreground mr-2">{c.protocolo}</span>
                    {c.titulo}
                  </p>
                  <Badge variant={c.status === "CONCLUIDO" ? "default" : "secondary"}>{c.status.replace(/_/g, " ")}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {c.categoria} · Unid. {c.reserva.unidade.numero} · Aberto em {formatarData(c.criadoEm)}
                  {c.dataVistoria ? ` · Vistoria: ${formatarData(c.dataVistoria)}` : ""}
                  {c.prazoConclusao ? ` · Prazo: ${formatarData(c.prazoConclusao)}` : ""}
                </p>
                <p className="text-muted-foreground">{c.descricao}</p>
                {c.laudo && (
                  <div className="rounded bg-muted p-2.5 text-xs">
                    <span className="font-medium">Parecer técnico:</span> {c.laudo}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
