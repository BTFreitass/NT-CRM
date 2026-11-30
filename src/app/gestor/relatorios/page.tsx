import type { Metadata } from "next";
import { Download } from "lucide-react";
import { exigirContexto } from "@/lib/auth";
import { formatarMoeda } from "@/lib/format";
import { resumoGerencial } from "@/modules/relatorios/relatorios.service";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Relatórios gerenciais" };

const EXPORTACOES = [
  { tipo: "leads", titulo: "Base de Leads", desc: "Contatos, origem, situação, corretor e score" },
  { tipo: "vendas", titulo: "Vendas e Reservas", desc: "Unidades, valores, corretores e status" },
  { tipo: "comissoes", titulo: "Comissões", desc: "Beneficiários, percentuais, NFs e pagamentos" },
  { tipo: "boletos", titulo: "Boletos / Financeiro", desc: "Parcelas pagas, em aberto e vencidas" },
  { tipo: "chamados", titulo: "Assistência Técnica", desc: "Protocolos, categorias, status e prazos" },
] as const;

export default async function RelatoriosPage() {
  const ctx = await exigirContexto("GESTOR");
  const r = await resumoGerencial(ctx);

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Relatórios gerenciais e exportação</h1>
        <p className="text-sm text-muted-foreground">Visão consolidada da operação comercial, financeira e pós-venda com exportação para Excel (CSV).</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>VGV vendido ({r.qtdVendas} vendas)</CardDescription>
            <CardTitle className="text-2xl">{formatarMoeda(r.vgvVendido)}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">{r.reservasAtivas} reserva(s) em andamento</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Base de leads</CardDescription>
            <CardTitle className="text-2xl">{r.totalLeads}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">{r.leadsAtivos} ativos no funil</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Comissões pagas</CardDescription>
            <CardTitle className="text-2xl">{formatarMoeda(r.comissoesPagas)}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">A pagar: {formatarMoeda(r.comissoesPrevistas)}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Satisfação (NPS)</CardDescription>
            <CardTitle className="text-2xl">{r.nps.nps !== null ? r.nps.nps : "—"}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {r.chamadosAbertos} chamado(s) aberto(s) · {r.chamadosConcluidos} concluído(s)
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Inadimplência e repasses</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">Repasses em andamento</p>
            <p className="text-lg font-semibold">{r.repassesAtivos}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Boletos pagos</p>
            <p className="text-lg font-semibold text-emerald-600">{r.boletosPagos}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Boletos vencidos</p>
            <p className="text-lg font-semibold text-destructive">
              {r.boletosVencidos} ({formatarMoeda(r.valorVencido)})
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Exportar planilhas (CSV / Excel)</CardTitle>
          <CardDescription>Os arquivos já saem em UTF-8 com separador ponto e vírgula, prontos para abrir no Excel.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {EXPORTACOES.map((item) => (
            <div key={item.tipo} className="flex flex-col justify-between gap-3 rounded-md border p-3.5">
              <div>
                <p className="font-medium text-sm">{item.titulo}</p>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
              <Button asChild size="sm" variant="outline" className="w-fit">
                <a href={`/api/relatorios/exportar?tipo=${item.tipo}`}>
                  <Download className="size-3.5" /> Baixar CSV
                </a>
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
