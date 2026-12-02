import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Download, FileSpreadsheet, FolderOpen, Landmark, ShieldCheck, Users, Wallet } from "lucide-react";
import { exigirContexto } from "@/lib/auth";
import { formatarMoeda } from "@/lib/format";
import { resumoGerencial } from "@/modules/relatorios/relatorios.service";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Relatórios gerenciais" };

const PASTAS_RELATORIOS = [
  {
    pasta: "CRM & Leads",
    icone: Users,
    cor: "text-sky-600 bg-sky-500/10",
    descricao: "Base completa de contatos, origens, situação no funil, corretor responsável e score.",
    exportTipo: "leads",
    atalho: { label: "Abrir Funil", href: "/gestor/funil" },
  },
  {
    pasta: "Vendas & Reservas",
    icone: Building2,
    cor: "text-primary bg-primary/10",
    descricao: "Unidades vendidas e reservadas, valores de tabela vs. fechamento e VGV por corretor.",
    exportTipo: "vendas",
    atalho: { label: "Abrir Dashboards", href: "/gestor/dashboards" },
  },
  {
    pasta: "Comissões & Lotes",
    icone: Wallet,
    cor: "text-emerald-600 bg-emerald-500/10",
    descricao: "Beneficiários (corretores e imobiliárias), percentuais, status de liberação e pagamentos.",
    exportTipo: "comissoes",
    atalho: { label: "Abrir Comissões", href: "/gestor/comissoes" },
  },
  {
    pasta: "Financeiro & Boletos",
    icone: FileSpreadsheet,
    cor: "text-amber-600 bg-amber-500/10",
    descricao: "Parcelas pagas, em aberto, inadimplência e posição de caixa do Portal do Cliente.",
    exportTipo: "boletos",
    atalho: { label: "Fluxo de Caixa", href: "/gestor/financeiro" },
  },
  {
    pasta: "Pós-venda & Assistência",
    icone: ShieldCheck,
    cor: "text-purple-600 bg-purple-500/10",
    descricao: "Chamados de assistência técnica, categorias, prazos de vistoria e pesquisas NPS.",
    exportTipo: "chamados",
    atalho: { label: "Ver Chamados", href: "/gestor/pos-venda/assistencia" },
  },
  {
    pasta: "Crédito & Repasses (CCA)",
    icone: Landmark,
    cor: "text-indigo-600 bg-indigo-500/10",
    descricao: "Acompanhamento de aprovações bancárias, financiamentos e liquidação de repasses.",
    exportTipo: null,
    atalho: { label: "Kanban Repasses", href: "/gestor/repasses/kanban" },
  },
] as const;

export default async function RelatoriosPage() {
  const ctx = await exigirContexto("GESTOR");
  const r = await resumoGerencial(ctx);

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-semibold">
          <FolderOpen className="size-6 text-primary" />
          Central de Relatórios &amp; Exportação
        </h1>
        <p className="text-sm text-muted-foreground">
          Relatórios organizados em pastas por área com exportação em 1 clique para Excel (CSV UTF-8).
        </p>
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

      {/* Pastas visuais por categoria */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {PASTAS_RELATORIOS.map((p) => {
          const Icone = p.icone;
          return (
            <Card key={p.pasta} className="flex flex-col justify-between transition-colors hover:border-primary/40">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <div className={`inline-flex size-10 items-center justify-center rounded-lg ${p.cor}`}>
                    <Icone className="size-5" />
                  </div>
                  <Badge variant="outline" className="text-[10px]">
                    Pasta
                  </Badge>
                </div>
                <CardTitle className="mt-2 text-base">{p.pasta}</CardTitle>
                <CardDescription className="text-xs">{p.descricao}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {p.exportTipo && (
                  <Button asChild size="sm" className="gap-1.5 text-xs">
                    <a href={`/api/relatorios/exportar?tipo=${p.exportTipo}`} download>
                      <Download className="size-3.5" /> Baixar Excel/CSV
                    </a>
                  </Button>
                )}
                <Button asChild size="sm" variant="outline" className="text-xs">
                  <Link href={p.atalho.href}>{p.atalho.label}</Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
