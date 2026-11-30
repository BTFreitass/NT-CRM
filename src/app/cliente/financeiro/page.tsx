import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { formatarData, formatarMoeda } from "@/lib/format";
import { resumoPortalCliente } from "@/modules/posvenda/portal.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BotaoCopiarLinha } from "@/components/cliente/AcoesCliente";

export const metadata: Metadata = { title: "Financeiro · Portal do Cliente" };

export default async function ClienteFinanceiroPage() {
  const ctx = await exigirContexto("CLIENTE");
  const dados = await resumoPortalCliente(ctx);

  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Financeiro e boletos</h1>
        <p className="text-sm text-muted-foreground">Consulte parcelas, status de pagamento e copie a 2ª via do código de barras.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Meus boletos ({dados.boletos.length})</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          {dados.boletos.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum boleto emitido ainda.</p>
          ) : (
            dados.boletos.map((b) => (
              <div key={b.id} className="grid gap-2 rounded-md border p-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium">
                      {b.descricao} · Unid. {b.reserva.unidade.numero}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Nosso nº {b.nossoNumero} · Vencimento {formatarData(b.vencimento)}
                      {b.pagoEm ? ` · Pago em ${formatarData(b.pagoEm)}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-semibold">{formatarMoeda(b.valor)}</span>
                    <Badge
                      variant={
                        b.statusEfetivo === "PAGO"
                          ? "default"
                          : b.statusEfetivo === "VENCIDO"
                            ? "destructive"
                            : "secondary"
                      }
                    >
                      {b.statusEfetivo}
                    </Badge>
                  </div>
                </div>
                {b.statusEfetivo !== "PAGO" && b.statusEfetivo !== "CANCELADO" && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded bg-muted px-2.5 py-1.5">
                    <code className="text-xs break-all">{b.linhaDigitavel}</code>
                    <BotaoCopiarLinha linha={b.linhaDigitavel} />
                  </div>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
