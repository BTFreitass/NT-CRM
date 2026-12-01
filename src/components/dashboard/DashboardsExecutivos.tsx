import Link from "next/link";
import { BarChart3, Building2, Flame, Layers, TrendingUp, Users } from "lucide-react";
import { formatarMoeda } from "@/lib/format";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface DadosDashboardExecutivo {
  kpis: {
    vgvVendido: number;
    qtdVendas: number;
    vgvEmNegociacao: number;
    qtdNegociacao: number;
    ticketMedio: number;
    taxaConversao: number;
    totalLeads: number;
    leadsNovosMes: number;
    leadsSemRetorno48h: number;
  };
  evolucaoMensal: Array<{ chave: string; rotulo: string; leads: number; vendas: number; vgv: number }>;
  funil: Array<{ id: string; nome: string; cor: string; quantidade: number; valorEstimado: number }>;
  origens: Array<{ origem: string; quantidade: number; percentual: number }>;
  empreendimentos: Array<{ nome: string; leads: number; reservas: number; vgv: number }>;
}

export function DashboardsExecutivos({
  base,
  dados,
}: {
  base: string;
  dados: DadosDashboardExecutivo;
}) {
  const { kpis, evolucaoMensal, funil, origens, empreendimentos } = dados;
  const maxLeadsMes = Math.max(1, ...evolucaoMensal.map((m) => m.leads));
  const maxVgvMes = Math.max(1, ...evolucaoMensal.map((m) => m.vgv));
  const maxEtapa = Math.max(1, ...funil.map((f) => f.quantidade));

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <BarChart3 className="size-6 text-primary" />
            Dashboards Executivos
          </h1>
          <p className="text-sm text-muted-foreground">
            Visão consolidada de VGV, valor em negociação por etapa do funil, conversão e evolução mensal.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <Link href={`${base}/leads/kanban`} className="rounded-md border px-3 py-1.5 font-medium hover:bg-accent">
            Abrir Kanban por mês
          </Link>
        </div>
      </div>

      {/* KPIs principais */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-emerald-500/30 bg-emerald-500/[0.04]">
          <CardHeader className="pb-1">
            <CardDescription>VGV Vendido</CardDescription>
            <CardTitle className="text-2xl text-emerald-600 dark:text-emerald-400">
              {formatarMoeda(kpis.vgvVendido)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {kpis.qtdVendas} venda(s) · Ticket médio {formatarMoeda(kpis.ticketMedio)}
          </CardContent>
        </Card>

        <Card className="border-primary/30 bg-primary/[0.04]">
          <CardHeader className="pb-1">
            <CardDescription>Em Negociação (Reservas Ativas)</CardDescription>
            <CardTitle className="text-2xl text-primary">{formatarMoeda(kpis.vgvEmNegociacao)}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {kpis.qtdNegociacao} reserva(s) em andamento
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1">
            <CardDescription>Base de Leads &amp; Conversão</CardDescription>
            <CardTitle className="text-2xl">
              {kpis.totalLeads}{" "}
              <span className="text-sm font-normal text-muted-foreground">({kpis.taxaConversao}% conv.)</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            +{kpis.leadsNovosMes} novo(s) neste mês
          </CardContent>
        </Card>

        <Card className={kpis.leadsSemRetorno48h > 0 ? "border-amber-500/40 bg-amber-500/[0.04]" : ""}>
          <CardHeader className="pb-1">
            <CardDescription className="flex items-center gap-1">
              <Flame className="size-3.5 text-amber-500" /> Leads sem retorno (+48h)
            </CardDescription>
            <CardTitle className="text-2xl text-amber-600 dark:text-amber-400">
              {kpis.leadsSemRetorno48h}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Atenção para não perder oportunidades
          </CardContent>
        </Card>
      </div>

      {/* Evolução Mensal (6 meses) */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="size-4 text-primary" /> Leads recebidos por mês (últimos 6 meses)
            </CardTitle>
            <CardDescription>Volume mensal de novos leads captados.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex h-44 items-end gap-3 pt-4">
              {evolucaoMensal.map((m) => {
                const altura = Math.max(6, Math.round((m.leads / maxLeadsMes) * 100));
                return (
                  <div key={m.chave} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="text-xs font-bold tabular-nums">{m.leads}</span>
                    <div className="flex h-32 w-full items-end">
                      <div
                        className="w-full rounded-t-md bg-gradient-to-t from-sky-600 to-sky-400 transition-all"
                        style={{ height: `${altura}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-muted-foreground">{m.rotulo}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="size-4 text-emerald-500" /> VGV gerado por mês (últimos 6 meses)
            </CardTitle>
            <CardDescription>Reservas ativas e vendas fechadas por competência.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex h-44 items-end gap-3 pt-4">
              {evolucaoMensal.map((m) => {
                const altura = Math.max(6, Math.round((m.vgv / maxVgvMes) * 100));
                return (
                  <div key={m.chave} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="text-[10px] font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                      {m.vgv > 0 ? `${Math.round(m.vgv / 1000)}k` : "0"}
                    </span>
                    <div className="flex h-32 w-full items-end">
                      <div
                        className="w-full rounded-t-md bg-gradient-to-t from-primary to-rose-400 transition-all"
                        style={{ height: `${altura}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-muted-foreground">{m.rotulo}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Funil com Quantidade + Valor R$ por etapa */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Layers className="size-4 text-primary" /> Funil Comercial: Quantidade e Valor Estimado por Etapa
          </CardTitle>
          <CardDescription>Acompanhe quantos leads e quanto dinheiro (R$) está em cada fase do atendimento.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          {funil.map((f) => {
            const pct = Math.max(3, Math.round((f.quantidade / maxEtapa) * 100));
            return (
              <div key={f.id} className="grid gap-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-2 font-medium">
                    <span className="size-2.5 rounded-full" style={{ background: f.cor }} />
                    {f.nome}
                  </span>
                  <div className="flex items-center gap-3 tabular-nums">
                    <Badge variant="secondary" className="text-[11px]">
                      {f.quantidade} lead(s)
                    </Badge>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {formatarMoeda(f.valorEstimado)}
                    </span>
                  </div>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: f.cor }} />
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Origens + Empreendimentos */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Leads por Origem</CardTitle>
            <CardDescription>Canais que mais geram oportunidades.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2.5">
            {origens.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sem dados de origem ainda.</p>
            ) : (
              origens.map((o) => (
                <div key={o.origem} className="grid gap-1 text-xs">
                  <div className="flex justify-between">
                    <span className="font-medium">{o.origem}</span>
                    <span className="text-muted-foreground">
                      {o.quantidade} ({o.percentual}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(4, o.percentual)}%` }} />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Building2 className="size-4 text-primary" /> Desempenho por Empreendimento
            </CardTitle>
            <CardDescription>Leads interessados, reservas/vendas e VGV acumulado.</CardDescription>
          </CardHeader>
          <CardContent>
            {empreendimentos.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum empreendimento com movimentação.</p>
            ) : (
              <div className="grid gap-2 text-xs">
                {empreendimentos.map((e) => (
                  <div key={e.nome} className="flex items-center justify-between rounded-lg border px-3 py-2">
                    <div>
                      <p className="font-semibold">{e.nome}</p>
                      <p className="text-muted-foreground">
                        {e.leads} lead(s) · {e.reservas} reserva(s)/venda(s)
                      </p>
                    </div>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">{formatarMoeda(e.vgv)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
