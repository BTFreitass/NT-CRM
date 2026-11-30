import type { Perfil } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { formatarMoeda } from "@/lib/format";
import { funilDeVendas } from "@/modules/funil/funil.service";
import { opcoesLeads } from "@/modules/leads/leads.service";
import { podeTransferirLead } from "@/modules/leads/leads.policy";
import { planificar } from "@/components/leads/ListaLeads";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FiltrosFunil } from "./FiltrosFunil";

export async function FunilVendas({ perfil, searchParams }: { perfil: Perfil; searchParams: Record<string, string | string[] | undefined> }) {
  const ctx = await exigirContexto(perfil);
  const [f, opcoes] = await Promise.all([funilDeVendas(ctx, planificar(searchParams)), opcoesLeads(ctx)]);
  const max = Math.max(1, ...f.etapas.map((e) => e.quantidade));
  const equipe = podeTransferirLead(ctx);

  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Funil de vendas</h1>
        <p className="text-sm text-muted-foreground">
          {f.de.split("-").reverse().join("/")} a {f.ate.split("-").reverse().join("/")} · cada etapa conta o que foi criado (vendas: concluídas) no período
        </p>
      </div>
      <FiltrosFunil de={f.de} ate={f.ate} empreendimentos={opcoes.empreendimentos} origens={opcoes.origens} corretores={equipe ? opcoes.corretores : []} />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ["Leads", String(f.etapas[0].quantidade)],
          ["VGV reservado", formatarMoeda(f.vgvReservado)],
          ["VGV vendido", formatarMoeda(f.vgvVendido)],
          ["Ticket médio", f.ticketMedio ? formatarMoeda(f.ticketMedio) : "—"],
        ].map(([r, v]) => (
          <Card key={r} className="py-4">
            <CardContent className="px-4">
              <p className="text-xs text-muted-foreground">{r}</p>
              <p className="text-2xl font-semibold tabular-nums" data-testid={`funil-${r}`}>
                {v}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Etapas</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="grid gap-3" aria-label="Funil de vendas">
            {f.etapas.map((e) => (
              <li key={e.chave} className="grid gap-1 sm:grid-cols-[9rem_1fr_11rem] sm:items-center sm:gap-3">
                <span className="text-sm font-medium">{e.nome}</span>
                <div className="h-7 rounded bg-muted" title={`${e.nome}: ${e.quantidade}`}>
                  <div className="flex h-full items-center rounded bg-primary px-2 text-xs font-semibold text-primary-foreground" style={{ width: `${Math.max(e.quantidade ? 4 : 0, (e.quantidade / max) * 100)}%` }}>
                    {e.quantidade > 0 && <span data-testid={`etapa-${e.chave}`}>{e.quantidade}</span>}
                  </div>
                </div>
                <span className="text-xs text-muted-foreground sm:text-right">
                  {e.chave === "leads"
                    ? "topo do funil"
                    : `${e.daAnterior <= 100 ? `${e.daAnterior.toLocaleString("pt-BR")}% da etapa anterior · ` : ""}${e.doTotal.toLocaleString("pt-BR")}% dos leads`}
                  {e.valor ? <span className="block text-foreground">{formatarMoeda(e.valor)}</span> : null}
                </span>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Por origem</CardTitle>
          </CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr className="border-b">
                  <th className="py-1 text-left">Origem</th>
                  <th className="py-1 text-right">Leads</th>
                  <th className="py-1 text-right">Vendas</th>
                  <th className="py-1 text-right">Conversão</th>
                </tr>
              </thead>
              <tbody>
                {f.porOrigem.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-muted-foreground">
                      Sem leads no período.
                    </td>
                  </tr>
                )}
                {f.porOrigem.map((o) => (
                  <tr key={o.origem} className="border-b last:border-0">
                    <td className="py-1.5">{o.origem}</td>
                    <td className="py-1.5 text-right tabular-nums">{o.leads}</td>
                    <td className="py-1.5 text-right tabular-nums">{o.vendas}</td>
                    <td className="py-1.5 text-right tabular-nums">{o.leads ? `${(Math.round((o.vendas / o.leads) * 1000) / 10).toLocaleString("pt-BR")}%` : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
        {equipe && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Por corretor</CardTitle>
            </CardHeader>
            <CardContent>
              <table className="w-full text-sm">
                <thead className="text-xs text-muted-foreground">
                  <tr className="border-b">
                    <th className="py-1 text-left">Corretor</th>
                    <th className="py-1 text-right">Leads</th>
                    <th className="py-1 text-right">Reservas</th>
                    <th className="py-1 text-right">Vendas</th>
                    <th className="py-1 text-right">VGV vendido</th>
                  </tr>
                </thead>
                <tbody>
                  {f.porCorretor.map((c) => (
                    <tr key={c.id} className="border-b last:border-0">
                      <td className="py-1.5">{c.nome}</td>
                      <td className="py-1.5 text-right tabular-nums">{c.leads}</td>
                      <td className="py-1.5 text-right tabular-nums">{c.reservas}</td>
                      <td className="py-1.5 text-right tabular-nums">{c.vendas}</td>
                      <td className="py-1.5 text-right tabular-nums">{formatarMoeda(c.vgv)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
