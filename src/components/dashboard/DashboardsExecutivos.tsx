"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  BarChart3,
  Building2,
  Eye,
  EyeOff,
  Flame,
  GripVertical,
  Layers,
  RotateCcw,
  SlidersHorizontal,
  TrendingUp,
  Users,
} from "lucide-react";
import { formatarMoeda } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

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

type WidgetId = "kpis" | "leads_mes" | "vgv_mes" | "funil" | "origens" | "empreendimentos";

const WIDGETS_PADRAO: { id: WidgetId; titulo: string; descricao: string }[] = [
  { id: "kpis", titulo: "Indicadores principais (KPIs)", descricao: "VGV vendido, em negociação, conversão e leads +48h" },
  { id: "leads_mes", titulo: "Leads recebidos por mês", descricao: "Gráfico de barras dos últimos 6 meses" },
  { id: "vgv_mes", titulo: "VGV gerado por mês", descricao: "Evolução mensal de reservas e vendas" },
  { id: "funil", titulo: "Funil Comercial (Qtd + Valor R$)", descricao: "Quantidade e valor estimado por etapa" },
  { id: "origens", titulo: "Leads por Origem", descricao: "Canais que mais geram oportunidades" },
  { id: "empreendimentos", titulo: "Desempenho por Empreendimento", descricao: "Leads, reservas e VGV acumulado por obra" },
];

type ConfigDashboard = {
  ordem: WidgetId[];
  ocultos: WidgetId[];
};

const PADRAO: ConfigDashboard = {
  ordem: WIDGETS_PADRAO.map((w) => w.id),
  ocultos: [],
};

function WidgetArrastavel({
  id,
  editando,
  onOcultar,
  children,
}: {
  id: WidgetId;
  editando: boolean;
  onOcultar: () => void;
  children: React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative transition-shadow ${isDragging ? "z-30 opacity-85 shadow-xl" : ""} ${
        editando ? "rounded-xl ring-1 ring-primary/40 ring-offset-2 ring-offset-background" : ""
      }`}
    >
      {editando && (
        <div className="mb-1.5 flex items-center justify-between rounded-t-lg bg-primary/10 px-3 py-1.5 text-xs">
          <button
            type="button"
            className="inline-flex cursor-grab items-center gap-1.5 font-semibold text-primary active:cursor-grabbing touch-none"
            {...attributes}
            {...listeners}
          >
            <GripVertical className="size-4" />
            Segure e arraste para reordenar
          </button>
          <button
            type="button"
            onClick={onOcultar}
            className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-muted-foreground hover:bg-background hover:text-foreground"
          >
            <EyeOff className="size-3.5" /> Ocultar
          </button>
        </div>
      )}
      {children}
    </div>
  );
}

function parseConfig(raw: string | null): ConfigDashboard {
  if (!raw) return PADRAO;
  try {
    const parsed = JSON.parse(raw) as Partial<ConfigDashboard>;
    const validos = new Set<WidgetId>(PADRAO.ordem);
    const ordem = Array.isArray(parsed.ordem)
      ? (parsed.ordem.filter((id): id is WidgetId => validos.has(id as WidgetId)) as WidgetId[])
      : [];
    for (const id of PADRAO.ordem) {
      if (!ordem.includes(id)) ordem.push(id);
    }
    const ocultos = Array.isArray(parsed.ocultos)
      ? (parsed.ocultos.filter((id): id is WidgetId => validos.has(id as WidgetId)) as WidgetId[])
      : [];
    return { ordem, ocultos };
  } catch {
    return PADRAO;
  }
}

export function DashboardsExecutivos({
  base,
  dados,
}: {
  base: string;
  dados: DadosDashboardExecutivo;
}) {
  const storageKey = `ntcrm_dashboard_cfg_${base}`;
  const [editando, setEditando] = useState(false);

  const rawSalvo = useSyncExternalStore(
    (onChange) => {
      const handler = () => onChange();
      window.addEventListener("storage", handler);
      window.addEventListener(`ntcrm-dash-${storageKey}`, handler);
      return () => {
        window.removeEventListener("storage", handler);
        window.removeEventListener(`ntcrm-dash-${storageKey}`, handler);
      };
    },
    () => window.localStorage.getItem(storageKey),
    () => null,
  );
  const config = parseConfig(rawSalvo);

  function atualizarConfig(nova: ConfigDashboard) {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(nova));
      window.dispatchEvent(new Event(`ntcrm-dash-${storageKey}`));
    } catch {
      // ignora erro de localStorage
    }
  }

  function toggleVisivel(id: WidgetId) {
    const jaOculto = config.ocultos.includes(id);
    atualizarConfig({
      ...config,
      ocultos: jaOculto ? config.ocultos.filter((x) => x !== id) : [...config.ocultos, id],
    });
  }

  const sensores = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIdx = config.ordem.indexOf(active.id as WidgetId);
    const newIdx = config.ordem.indexOf(over.id as WidgetId);
    if (oldIdx < 0 || newIdx < 0) return;
    atualizarConfig({ ...config, ordem: arrayMove(config.ordem, oldIdx, newIdx) });
  }

  const { kpis, evolucaoMensal, funil, origens, empreendimentos } = dados;
  const maxLeadsMes = Math.max(1, ...evolucaoMensal.map((m) => m.leads));
  const maxVgvMes = Math.max(1, ...evolucaoMensal.map((m) => m.vgv));
  const maxEtapa = Math.max(1, ...funil.map((f) => f.quantidade));

  const visiveis = config.ordem.filter((id) => !config.ocultos.includes(id));

  function renderWidget(id: WidgetId) {
    switch (id) {
      case "kpis":
        return (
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
              <CardContent className="text-xs text-muted-foreground">+{kpis.leadsNovosMes} novo(s) neste mês</CardContent>
            </Card>

            <Card className={kpis.leadsSemRetorno48h > 0 ? "border-amber-500/40 bg-amber-500/[0.04]" : ""}>
              <CardHeader className="pb-1">
                <CardDescription className="flex items-center gap-1">
                  <Flame className="size-3.5 text-amber-500" /> Leads sem retorno (+48h)
                </CardDescription>
                <CardTitle className="text-2xl text-amber-600 dark:text-amber-400">{kpis.leadsSemRetorno48h}</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">Atenção para não perder oportunidades</CardContent>
            </Card>
          </div>
        );

      case "leads_mes":
        return (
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
        );

      case "vgv_mes":
        return (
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
        );

      case "funil":
        return (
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
        );

      case "origens":
        return (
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
        );

      case "empreendimentos":
        return (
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
        );
    }
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <BarChart3 className="size-6 text-primary" />
            Dashboards Executivos
          </h1>
          <p className="text-sm text-muted-foreground">
            Personalize quais blocos deseja ver e segure e arraste para organizar na sua ordem preferida.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={editando ? "default" : "outline"}
            onClick={() => setEditando((v) => !v)}
            className="gap-1.5"
          >
            <SlidersHorizontal className="size-4" />
            {editando ? "Concluir edição" : "Personalizar dashboard"}
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href={`${base}/leads/kanban`}>Abrir Kanban por mês</Link>
          </Button>
        </div>
      </div>

      {/* Painel de personalização */}
      {editando && (
        <Card className="border-primary/40 bg-primary/[0.03]">
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="text-sm">Escolher blocos visíveis</CardTitle>
                <CardDescription className="text-xs">
                  Ative ou desative qualquer gráfico abaixo e arraste os blocos para reorganizar o layout.
                </CardDescription>
              </div>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="h-7 gap-1 text-xs"
                onClick={() => atualizarConfig(PADRAO)}
              >
                <RotateCcw className="size-3.5" /> Restaurar padrão
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {WIDGETS_PADRAO.map((w) => {
              const ativo = !config.ocultos.includes(w.id);
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => toggleVisivel(w.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    ativo
                      ? "border-primary/50 bg-primary/15 text-primary"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {ativo ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                  {w.titulo}
                </button>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Blocos ordenáveis via segurar e arrastar */}
      {visiveis.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            Todos os blocos estão ocultos. Clique em <strong>Personalizar dashboard</strong> para reativar os gráficos que desejar.
          </CardContent>
        </Card>
      ) : (
        <DndContext sensors={sensores} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={visiveis} strategy={verticalListSortingStrategy}>
            <div className="grid gap-6">
              {visiveis.map((id) => (
                <WidgetArrastavel
                  key={id}
                  id={id}
                  editando={editando}
                  onOcultar={() => toggleVisivel(id)}
                >
                  {renderWidget(id)}
                </WidgetArrastavel>
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}
