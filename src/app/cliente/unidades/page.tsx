import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { formatarData, formatarMoeda } from "@/lib/format";
import { resumoPortalCliente } from "@/modules/posvenda/portal.service";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Minhas unidades · Portal do Cliente" };

export default async function ClienteUnidadesPage() {
  const ctx = await exigirContexto("CLIENTE");
  const dados = await resumoPortalCliente(ctx);

  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Minhas unidades</h1>
        <p className="text-sm text-muted-foreground">Dados da unidade adquirida, contratos e previsão de entrega.</p>
      </div>
      {dados.reservas.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">Nenhuma unidade vinculada.</CardContent>
        </Card>
      ) : (
        dados.reservas.map((r) => {
          const emp = r.unidade.bloco.etapa.empreendimento;
          return (
            <Card key={r.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  {emp.nome} · Unidade {r.unidade.numero}
                  <Badge variant="secondary">{r.situacao.nome}</Badge>
                </CardTitle>
                <CardDescription>
                  {r.unidade.bloco.nome} · {r.unidade.tipologia} · {Number(r.unidade.areaPrivativa).toLocaleString("pt-BR")} m² privativos
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 text-sm sm:grid-cols-3">
                <div>
                  <p className="text-xs text-muted-foreground">Valor contratado</p>
                  <p className="font-semibold">{formatarMoeda(r.valorTotal)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Previsão de entrega</p>
                  <p className="font-medium">{formatarData(emp.previsaoEntrega)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Andamento da obra</p>
                  <p className="font-medium">
                    {emp.statusObra} ({emp.percentualObra}%)
                  </p>
                </div>
                {r.contratos.length > 0 && (
                  <div className="sm:col-span-3 border-t pt-3">
                    <p className="mb-2 text-xs font-medium text-muted-foreground">Contratos</p>
                    <div className="grid gap-1.5">
                      {r.contratos.map((c) => (
                        <div key={c.id} className="flex items-center justify-between rounded border px-3 py-1.5">
                          <span>{c.titulo}</span>
                          <Badge variant={c.status === "ASSINADO" ? "default" : "outline"}>{c.status}</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
}
