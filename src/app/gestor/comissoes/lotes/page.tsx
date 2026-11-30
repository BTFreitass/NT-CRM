import Link from "next/link";
import { exigirContexto } from "@/lib/auth";
import { formatarData, formatarMoeda } from "@/lib/format";
import { listarLotes } from "@/modules/comissoes/comissoes.service";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Lotes de pagamento" };

export default async function Page() {
  const ctx = await exigirContexto("GESTOR");
  const lotes = await listarLotes(ctx);
  return (
    <div className="grid gap-4">
      <div>
        <Link href="/gestor/comissoes" className="text-sm text-muted-foreground hover:underline">
          ← Comissões
        </Link>
        <h1 className="text-2xl font-semibold">Lotes de pagamento</h1>
      </div>
      <Card>
        <CardContent>
          {lotes.length === 0 && <p className="text-sm text-muted-foreground">Nenhum lote pago ainda.</p>}
          <ul className="divide-y">
            {lotes.map((l) => (
              <li key={l.id} className="flex items-center justify-between py-2 text-sm">
                <span>
                  <span className="font-medium">{l.descricao}</span>
                  <span className="block text-xs text-muted-foreground">
                    {formatarData(l.dataPagamento)} · {l._count.comissoes} comissão(ões)
                  </span>
                </span>
                <span className="font-semibold tabular-nums">{formatarMoeda(l.total)}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
