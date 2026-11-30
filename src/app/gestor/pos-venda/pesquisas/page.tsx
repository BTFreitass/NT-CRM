import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { formatarData } from "@/lib/format";
import { resumoPesquisasGestor } from "@/modules/posvenda/assistencia.service";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FormEnviarPesquisa } from "./FormEnviarPesquisa";

export const metadata: Metadata = { title: "Pesquisas de satisfação (NPS)" };

export default async function PesquisasGestorPage() {
  const ctx = await exigirContexto("GESTOR");
  const { nps, pesquisas, reservasVendidas } = await resumoPesquisasGestor(ctx);

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Pesquisas de satisfação (NPS)</h1>
        <p className="text-sm text-muted-foreground">Acompanhe a satisfação dos compradores na venda, entrega e pós-venda.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>NPS Geral</CardDescription>
            <CardTitle className="text-3xl">{nps.nps !== null ? nps.nps : "—"}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">Média: {nps.media ?? "—"} / 10</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Promotores (9–10)</CardDescription>
            <CardTitle className="text-2xl text-emerald-600">{nps.promotores}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Neutros (7–8)</CardDescription>
            <CardTitle className="text-2xl text-amber-600">{nps.neutros}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Detratores (0–6)</CardDescription>
            <CardTitle className="text-2xl text-destructive">{nps.detratores}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <FormEnviarPesquisa
        reservas={reservasVendidas.map((r) => ({
          id: r.id,
          label: `${r.pessoa.nome} · Unid. ${r.unidade.numero}`,
        }))}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Respostas e envios ({pesquisas.length})</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2">
          {pesquisas.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma pesquisa enviada ainda.</p>
          ) : (
            pesquisas.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm">
                <div>
                  <p className="font-medium">
                    {p.pessoa.nome} · Unid. {p.reserva.unidade.numero}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Etapa: {p.etapa} · {p.respondidaEm ? `Respondida em ${formatarData(p.respondidaEm)}` : "Aguardando resposta"}
                  </p>
                  {p.comentario && <p className="mt-1 text-xs italic text-muted-foreground">&ldquo;{p.comentario}&rdquo;</p>}
                </div>
                <Badge variant={p.nota === null ? "outline" : p.nota >= 9 ? "default" : p.nota >= 7 ? "secondary" : "destructive"}>
                  {p.nota !== null ? `Nota ${p.nota}` : "Pendente"}
                </Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
