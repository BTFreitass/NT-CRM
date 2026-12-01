"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Columns3,
  HardHat,
  Receipt,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";

type AbaId = "gestor" | "espelho" | "kanban" | "pdv" | "cliente";

const ABAS: { id: AbaId; label: string; rota: string; icone: typeof BarChart3 }[] = [
  { id: "gestor", label: "Painel Gestor", rota: "nt-crm.app/gestor", icone: BarChart3 },
  { id: "espelho", label: "Espelho de Vendas", rota: "nt-crm.app/gestor/disponibilidade", icone: Building2 },
  { id: "kanban", label: "Kanban de Leads", rota: "nt-crm.app/corretor/leads/kanban", icone: Columns3 },
  { id: "pdv", label: "PDV · Plantão", rota: "nt-crm.app/pdv", icone: UserCheck },
  { id: "cliente", label: "Portal do Cliente", rota: "nt-crm.app/cliente", icone: HardHat },
];

const UNIDADES_ESPELHO = [
  { num: "101", status: "VENDIDA", tipo: "2Q · 58m²", valor: "R$ 249 mil" },
  { num: "102", status: "DISPONIVEL", tipo: "2Q · 58m²", valor: "R$ 254 mil" },
  { num: "103", status: "RESERVADA", tipo: "3Q · 74m²", valor: "R$ 319 mil" },
  { num: "104", status: "VENDIDA", tipo: "3Q · 74m²", valor: "R$ 319 mil" },
  { num: "201", status: "DISPONIVEL", tipo: "2Q · 58m²", valor: "R$ 259 mil" },
  { num: "202", status: "DISPONIVEL", tipo: "2Q · 58m²", valor: "R$ 259 mil" },
  { num: "203", status: "EM_PROCESSO", tipo: "3Q · 74m²", valor: "R$ 325 mil" },
  { num: "204", status: "BLOQUEADA", tipo: "3Q · 74m²", valor: "R$ 325 mil" },
  { num: "301", status: "VENDIDA", tipo: "2Q · 58m²", valor: "R$ 264 mil" },
  { num: "302", status: "RESERVADA", tipo: "2Q · 58m²", valor: "R$ 264 mil" },
  { num: "303", status: "DISPONIVEL", tipo: "3Q · 74m²", valor: "R$ 332 mil" },
  { num: "304", status: "DISPONIVEL", tipo: "3Q · 74m²", valor: "R$ 332 mil" },
] as const;

const COR_UNIDADE: Record<string, string> = {
  DISPONIVEL: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  RESERVADA: "border-amber-500/40 bg-amber-500/15 text-amber-300",
  EM_PROCESSO: "border-sky-500/40 bg-sky-500/15 text-sky-300",
  VENDIDA: "border-red-500/40 bg-red-500/15 text-red-300",
  BLOQUEADA: "border-zinc-700 bg-zinc-800/70 text-zinc-400",
};

export function ShowcaseSistema() {
  const [indice, setIndice] = useState(0);
  const [pausado, setPausado] = useState(false);
  const ativa = ABAS[indice];

  useEffect(() => {
    if (pausado) return;
    const timer = setInterval(() => {
      setIndice((atual) => (atual + 1) % ABAS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [pausado]);

  const anterior = () => setIndice((atual) => (atual - 1 + ABAS.length) % ABAS.length);
  const proximo = () => setIndice((atual) => (atual + 1) % ABAS.length);

  return (
    <div
      className="mx-auto mt-12 max-w-5xl"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
    >
      {/* Seletor de telas */}
      <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
        {ABAS.map((item, idx) => {
          const Icone = item.icone;
          const sel = idx === indice;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setIndice(idx)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                sel
                  ? "bg-primary text-white shadow-md shadow-primary/30"
                  : "border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icone className="size-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Janela do sistema com carrossel horizontal deslizante */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 shadow-2xl shadow-black/60">
        {/* Barra do navegador */}
        <div className="flex items-center justify-between border-b border-white/10 bg-zinc-900/90 px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-red-500/80" />
            <span className="size-2.5 rounded-full bg-amber-500/80" />
            <span className="size-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <div className="rounded-md border border-white/10 bg-zinc-950/80 px-3 py-0.5 font-mono text-[11px] text-zinc-400">
            https://{ativa.rota}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={anterior}
              aria-label="Tela anterior"
              className="rounded-md border border-white/10 bg-white/5 p-1 text-zinc-300 transition-colors hover:bg-white/15 hover:text-white"
            >
              <ChevronLeft className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={proximo}
              aria-label="Próxima tela"
              className="rounded-md border border-white/10 bg-white/5 p-1 text-zinc-300 transition-colors hover:bg-white/15 hover:text-white"
            >
              <ChevronRight className="size-3.5" />
            </button>
          </div>
        </div>

        {/* Faixa deslizante (Carrossel) */}
        <div className="overflow-hidden">
          <div
            className="flex transition-transform duration-700 ease-in-out"
            style={{ transform: `translateX(-${indice * 100}%)` }}
          >
            {/* Slide 1: Painel Gestor */}
            <div className="w-full shrink-0 p-5 text-left sm:p-6">
              <div className="grid gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-white">Visão Geral · Residencial Vila Nova</p>
                    <p className="text-xs text-zinc-400">Multi-empresa · Atualizado em tempo real</p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-md border border-primary/40 bg-primary/15 px-2.5 py-1 text-[11px] font-medium text-red-300">
                    <Sparkles className="size-3" /> Modo Administrador · 6 painéis
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-4">
                  {[
                    { label: "VGV Vendido", valor: "R$ 4,82 M", sub: "+18% este mês", cor: "text-emerald-400" },
                    { label: "Leads Ativos", valor: "148", sub: "22 novos hoje", cor: "text-sky-400" },
                    { label: "Reservas Ativas", valor: "16", sub: "7 em repasse", cor: "text-amber-400" },
                    { label: "NPS Pós-venda", valor: "86", sub: "Zona de excelência", cor: "text-primary" },
                  ].map((kpi) => (
                    <div key={kpi.label} className="rounded-xl border border-white/10 bg-zinc-900/70 p-3.5">
                      <p className="text-[11px] text-zinc-400">{kpi.label}</p>
                      <p className="mt-1 text-xl font-bold text-white">{kpi.valor}</p>
                      <p className={`mt-0.5 text-[11px] ${kpi.cor}`}>{kpi.sub}</p>
                    </div>
                  ))}
                </div>

                <div className="grid gap-3 lg:grid-cols-12">
                  <div className="rounded-xl border border-white/10 bg-zinc-900/70 p-4 lg:col-span-7">
                    <p className="mb-3 text-xs font-medium text-zinc-300">Evolução de vendas (últimos 6 meses)</p>
                    <div className="flex h-32 items-end gap-2.5">
                      {[
                        { mes: "Jul", pct: 42 },
                        { mes: "Ago", pct: 58 },
                        { mes: "Set", pct: 51 },
                        { mes: "Out", pct: 74 },
                        { mes: "Nov", pct: 86 },
                        { mes: "Dez", pct: 100 },
                      ].map((b) => (
                        <div key={b.mes} className="flex flex-1 flex-col items-center gap-1.5">
                          <div className="w-full rounded-t-md bg-gradient-to-t from-primary/80 to-red-400" style={{ height: `${b.pct}%` }} />
                          <span className="text-[10px] text-zinc-400">{b.mes}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-zinc-900/70 p-4 lg:col-span-5">
                    <p className="mb-3 text-xs font-medium text-zinc-300">Ranking de corretores</p>
                    <div className="grid gap-2 text-xs">
                      {[
                        { nome: "Carlos Eduardo Silva", vgv: "R$ 1,92 M", vendas: "7 vendas" },
                        { nome: "Fernanda Rocha", vgv: "R$ 1,64 M", vendas: "6 vendas" },
                        { nome: "Juliana Moraes", vgv: "R$ 1,26 M", vendas: "4 vendas" },
                      ].map((c, i) => (
                        <div key={c.nome} className="flex items-center justify-between rounded-lg border border-white/5 bg-zinc-950/60 px-3 py-2">
                          <div className="flex items-center gap-2">
                            <span className="flex size-5 items-center justify-center rounded-full bg-primary/20 text-[10px] font-bold text-red-300">
                              {i + 1}
                            </span>
                            <span className="font-medium text-zinc-200">{c.nome}</span>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-white">{c.vgv}</p>
                            <p className="text-[10px] text-zinc-400">{c.vendas}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Slide 2: Espelho de Vendas */}
            <div className="w-full shrink-0 p-5 text-left sm:p-6">
              <div className="grid gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-white">Espelho de Vendas · Torre A</p>
                    <p className="text-xs text-zinc-400">Reserva com trava transacional: impossível reservar a mesma unidade duas vezes</p>
                  </div>
                  <div className="flex flex-wrap gap-2 text-[11px]">
                    <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-emerald-300">5 Disponíveis</span>
                    <span className="rounded bg-amber-500/20 px-2 py-0.5 text-amber-300">2 Reservadas</span>
                    <span className="rounded bg-red-500/20 px-2 py-0.5 text-red-300">3 Vendidas</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {UNIDADES_ESPELHO.map((u) => (
                    <div key={u.num} className={`rounded-xl border p-3 ${COR_UNIDADE[u.status]}`}>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold">Unid. {u.num}</span>
                        <span className="text-[10px] uppercase opacity-80">{u.status.replace("_", " ")}</span>
                      </div>
                      <p className="mt-1 text-[11px] opacity-90">{u.tipo}</p>
                      <p className="mt-1.5 text-xs font-semibold text-white">{u.valor}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Slide 3: Kanban de Leads */}
            <div className="w-full shrink-0 p-5 text-left sm:p-6">
              <div className="grid gap-3 sm:grid-cols-4">
                {[
                  {
                    col: "Novo (Roleta)",
                    cor: "bg-sky-500",
                    cards: [
                      { nome: "Ana Paula Ribeiro", origem: "Site · Google", score: 82 },
                      { nome: "Bruno Henrique", origem: "Meta Ads", score: 68 },
                    ],
                  },
                  {
                    col: "Em atendimento",
                    cor: "bg-indigo-500",
                    cards: [
                      { nome: "Gabriela Fontes", origem: "Indicação", score: 91 },
                      { nome: "Henrique Barreto", origem: "WhatsApp", score: 74 },
                    ],
                  },
                  {
                    col: "Visita agendada",
                    cor: "bg-amber-500",
                    cards: [{ nome: "Isabela Prado", origem: "Plantão PDV", score: 95 }],
                  },
                  {
                    col: "Pré-cadastro",
                    cor: "bg-emerald-500",
                    cards: [
                      { nome: "Paulo Sérgio Matos", origem: "Caixa · Aprovado", score: 98 },
                      { nome: "Olívia Rezende", origem: "Em análise CCA", score: 89 },
                    ],
                  },
                ].map((col) => (
                  <div key={col.col} className="rounded-xl border border-white/10 bg-zinc-900/60 p-3">
                    <div className="mb-2.5 flex items-center gap-2">
                      <span className={`size-2 rounded-full ${col.cor}`} />
                      <span className="text-xs font-semibold text-white">{col.col}</span>
                    </div>
                    <div className="grid gap-2">
                      {col.cards.map((c) => (
                        <div key={c.nome} className="rounded-lg border border-white/10 bg-zinc-950 p-2.5">
                          <p className="text-xs font-medium text-white">{c.nome}</p>
                          <div className="mt-1.5 flex items-center justify-between text-[10px] text-zinc-400">
                            <span>{c.origem}</span>
                            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-semibold text-emerald-300">
                              Score {c.score}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Slide 4: PDV · Plantão */}
            <div className="w-full shrink-0 p-5 text-left sm:p-6">
              <div className="grid gap-4 lg:grid-cols-12">
                <div className="rounded-xl border border-primary/40 bg-primary/10 p-4 lg:col-span-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-red-300">Corretor da vez</p>
                  <p className="mt-1 text-lg font-bold text-white">Carlos Eduardo Silva</p>
                  <p className="text-xs text-zinc-300">Estande Residencial Vila Nova · 3 atendimentos hoje</p>
                  <div className="mt-4 grid gap-2 border-t border-white/10 pt-3 text-xs text-zinc-300">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-3.5 text-emerald-400" />
                      Cadastro rápido de visitante em 15s
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-3.5 text-emerald-400" />
                      Notificação instantânea + rotação automática
                    </div>
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-zinc-900/70 p-4 lg:col-span-7">
                  <p className="mb-3 text-xs font-semibold text-zinc-200">Fila ativa do plantão</p>
                  <div className="grid gap-2 text-xs">
                    {[
                      { pos: 1, nome: "Carlos Eduardo Silva", status: "Da vez", cor: "bg-emerald-500/20 text-emerald-300" },
                      { pos: 2, nome: "Fernanda Rocha", status: "Disponível", cor: "bg-sky-500/20 text-sky-300" },
                      { pos: 3, nome: "Marcelo Azevedo", status: "Em atendimento", cor: "bg-amber-500/20 text-amber-300" },
                    ].map((p) => (
                      <div key={p.nome} className="flex items-center justify-between rounded-lg border border-white/5 bg-zinc-950/70 px-3 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <span className="flex size-5 items-center justify-center rounded-full bg-zinc-800 text-[11px] font-bold text-white">
                            {p.pos}
                          </span>
                          <span className="font-medium text-white">{p.nome}</span>
                        </div>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${p.cor}`}>{p.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Slide 5: Portal do Cliente */}
            <div className="w-full shrink-0 p-5 text-left sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-zinc-900/70 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-white">Andamento da obra · Vila Nova</p>
                    <span className="text-xs font-bold text-emerald-400">68%</span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-primary to-emerald-400" />
                  </div>
                  <div className="mt-3 grid gap-1.5 text-[11px] text-zinc-300">
                    {[
                      ["Fundação", "100%"],
                      ["Estrutura", "100%"],
                      ["Alvenaria", "80%"],
                      ["Instalações", "45%"],
                    ].map(([etapa, pct]) => (
                      <div key={etapa} className="flex justify-between">
                        <span className="text-zinc-400">{etapa}</span>
                        <span className="font-medium text-white">{pct}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-zinc-900/70 p-4">
                  <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-white">
                    <Receipt className="size-3.5 text-primary" /> Boletos e assistência técnica
                  </p>
                  <div className="grid gap-2 text-xs">
                    <div className="flex items-center justify-between rounded-lg border border-white/5 bg-zinc-950/70 px-3 py-2">
                      <div>
                        <p className="font-medium text-white">Sinal · Parcela 1</p>
                        <p className="text-[10px] text-zinc-400">R$ 14.495,00</p>
                      </div>
                      <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-300">PAGO</span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-white/5 bg-zinc-950/70 px-3 py-2">
                      <div>
                        <p className="font-medium text-white">Mensal · Parcela 1</p>
                        <p className="text-[10px] text-zinc-400">R$ 805,28 · 2ª via disponível</p>
                      </div>
                      <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] text-amber-300">ABERTO</span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-white/5 bg-zinc-950/70 px-3 py-2">
                      <div>
                        <p className="font-medium text-white">Chamado AT-2026-100001</p>
                        <p className="text-[10px] text-zinc-400">Vistoria agendada</p>
                      </div>
                      <Users className="size-3.5 text-sky-400" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Indicadores (bolinhas) do carrossel */}
        <div className="flex items-center justify-center gap-2 border-t border-white/10 bg-zinc-900/50 py-2.5">
          {ABAS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIndice(idx)}
              aria-label={`Ir para ${item.label}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === indice ? "w-7 bg-primary" : "w-1.5 bg-zinc-600 hover:bg-zinc-400"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
