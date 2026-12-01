"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Columns3,
  FileSpreadsheet,
  Globe,
  HardHat,
  Home,
  Landmark,
  MessageCircle,
  Receipt,
  Repeat,
  Sparkles,
  Trophy,
  UserCheck,
  Users,
  Wallet,
  Wand2,
} from "lucide-react";

type AbaId =
  | "gestor"
  | "espelho"
  | "kanban"
  | "vitrine"
  | "match"
  | "metas"
  | "ia"
  | "credito"
  | "comissoes"
  | "avulsos"
  | "roleta"
  | "relatorios"
  | "pdv"
  | "cliente";

const ABAS: { id: AbaId; label: string; rota: string; icone: typeof BarChart3 }[] = [
  { id: "gestor", label: "Painel Gestor", rota: "nt-crm.app/gestor", icone: BarChart3 },
  { id: "espelho", label: "Espelho de Vendas", rota: "nt-crm.app/gestor/disponibilidade", icone: Building2 },
  { id: "kanban", label: "Kanban de Leads", rota: "nt-crm.app/corretor/leads/kanban", icone: Columns3 },
  { id: "vitrine", label: "Vitrine Pública", rota: "nt-crm.app/vitrine/sua-imobiliaria", icone: Globe },
  { id: "match", label: "Match Inteligente", rota: "nt-crm.app/corretor/leads/ana-paula", icone: Wand2 },
  { id: "metas", label: "Metas & Pódio", rota: "nt-crm.app/gestor/metas", icone: Trophy },
  { id: "ia", label: "SDR IA + PDF", rota: "nt-crm.app/gestor/ia", icone: Sparkles },
  { id: "credito", label: "Crédito & Repasse", rota: "nt-crm.app/correspondente/repasses", icone: Landmark },
  { id: "comissoes", label: "Comissões & Lotes", rota: "nt-crm.app/gestor/comissoes", icone: Wallet },
  { id: "avulsos", label: "Avulsos & XML", rota: "nt-crm.app/gestor/imoveis", icone: Home },
  { id: "roleta", label: "Roleta & Webhooks", rota: "nt-crm.app/gestor/configuracoes/distribuicao", icone: Repeat },
  { id: "relatorios", label: "Relatórios Excel", rota: "nt-crm.app/gestor/relatorios", icone: FileSpreadsheet },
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
            <span className="mr-1 font-mono text-[10px] text-zinc-400">
              {indice + 1}/{ABAS.length}
            </span>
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

            {/* Slide 4: Vitrine Pública */}
            <div className="w-full shrink-0 p-5 text-left sm:p-6">
              <div className="grid gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-white">Vitrine Pública Automática · Sua Imobiliária</p>
                    <p className="text-xs text-zinc-400">Hotsite incluso com lançamentos + revenda e captura de leads direto na roleta</p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                    <Globe className="size-3" /> Online automaticamente
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    {
                      tag: "Lançamento",
                      nome: "Residencial Vila Nova",
                      local: "Aracaju · SE",
                      detalhe: "2 e 3 quartos · 12 unidades livres",
                      preco: "A partir de R$ 249.000",
                    },
                    {
                      tag: "Revenda · XML",
                      nome: "Apto Vista Mar Atalaia",
                      local: "Atalaia · Aracaju",
                      detalhe: "3q (1 suíte) · 92 m² · 2 vagas",
                      preco: "R$ 485.000",
                    },
                    {
                      tag: "Revenda · XML",
                      nome: "Casa Condomínio Jardins",
                      local: "Jardins · Aracaju",
                      detalhe: "4q · 180 m² · Área gourmet",
                      preco: "R$ 890.000",
                    },
                  ].map((im) => (
                    <div key={im.nome} className="flex flex-col justify-between rounded-xl border border-white/10 bg-zinc-900/70 p-3.5">
                      <div>
                        <span className="rounded bg-primary/20 px-2 py-0.5 text-[10px] font-semibold text-red-300">{im.tag}</span>
                        <p className="mt-2 text-xs font-bold text-white">{im.nome}</p>
                        <p className="text-[11px] text-zinc-400">{im.local}</p>
                        <p className="mt-1.5 text-[11px] text-zinc-300">{im.detalhe}</p>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5">
                        <span className="text-xs font-bold text-emerald-400">{im.preco}</span>
                        <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] text-white">Tenho interesse</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Slide 5: Match Inteligente */}
            <div className="w-full shrink-0 p-5 text-left sm:p-6">
              <div className="grid gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-white">
                      <Wand2 className="size-4 text-primary" /> Match Inteligente · Lead Ana Paula Ribeiro
                    </p>
                    <p className="text-xs text-zinc-400">
                      Renda R$ 10.000/mês → Poder de compra estimado até R$ 445.000 (parcela até 30% da renda)
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    3 opções ideais
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    { nome: "Vila Nova · Un. 201", info: "Torre A · 2q · 58m²", valor: "R$ 259.000", parcela: "R$ 1.742/mês", match: "98%" },
                    { nome: "Vila Nova · Un. 303", info: "Torre A · 3q · 74m²", valor: "R$ 332.000", parcela: "R$ 2.233/mês", match: "95%" },
                    { nome: "Apto 2q Atalaia", info: "Avulso · 64m² · 1 vaga", valor: "R$ 380.000", parcela: "R$ 2.556/mês", match: "88%" },
                  ].map((m) => (
                    <div key={m.nome} className="rounded-xl border border-white/10 bg-zinc-900/70 p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{m.nome}</span>
                        <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                          {m.match} match
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-zinc-400">{m.info}</p>
                      <div className="mt-2.5 flex items-baseline justify-between border-t border-white/10 pt-2 text-xs">
                        <span className="font-bold text-white">{m.valor}</span>
                        <span className="font-semibold text-red-300">{m.parcela}</span>
                      </div>
                      <div className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 py-1 text-[11px] font-medium text-emerald-300">
                        <MessageCircle className="size-3" /> Enviar no WhatsApp
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Slide 6: Metas & Gamificação */}
            <div className="w-full shrink-0 p-5 text-left sm:p-6">
              <div className="grid gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-white">
                      <Trophy className="size-4 text-amber-400" /> Metas &amp; Gamificação Comercial
                    </p>
                    <p className="text-xs text-zinc-400">Meta mensal de VGV da empresa e pódio de corretores em tempo real</p>
                  </div>
                  <span className="rounded-full bg-primary/20 px-2.5 py-0.5 text-[11px] font-bold text-red-300">
                    86% da meta mensal
                  </span>
                </div>
                <div className="rounded-xl border border-white/10 bg-zinc-900/70 p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-300">VGV Realizado: <strong className="text-white">R$ 1.548.000</strong></span>
                    <span className="text-zinc-400">Meta: R$ 1.800.000 (6 vendas)</span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div className="h-full w-[86%] rounded-full bg-gradient-to-r from-primary to-amber-400" />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    { pos: "1º · Ouro", cor: "border-amber-400/50 bg-amber-500/10 text-amber-300", nome: "Carlos Eduardo", vgv: "R$ 680 mil", meta: "105% meta" },
                    { pos: "2º · Prata", cor: "border-zinc-400/40 bg-zinc-500/10 text-zinc-200", nome: "Fernanda Rocha", vgv: "R$ 518 mil", meta: "94% meta" },
                    { pos: "3º · Bronze", cor: "border-orange-500/40 bg-orange-500/10 text-orange-300", nome: "Juliana Moraes", vgv: "R$ 350 mil", meta: "78% meta" },
                  ].map((p) => (
                    <div key={p.nome} className={`rounded-xl border p-3 ${p.cor}`}>
                      <p className="text-[10px] font-bold uppercase">{p.pos}</p>
                      <p className="mt-1 text-xs font-bold text-white">{p.nome}</p>
                      <div className="mt-2 flex items-baseline justify-between text-xs">
                        <span className="font-bold text-white">{p.vgv}</span>
                        <span className="text-[10px] opacity-90">{p.meta}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Slide 7: SDR IA + Proposta PDF */}
            <div className="w-full shrink-0 p-5 text-left sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-zinc-900/70 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-white">
                    <Sparkles className="size-3.5 text-primary" /> Qualificação automática (SDR IA)
                  </p>
                  <p className="mt-2 rounded-lg border border-white/5 bg-zinc-950/70 p-2.5 text-[11px] italic text-zinc-300">
                    &ldquo;Olá, vi o 2 quartos no Vila Nova. Tenho renda de R$ 6.500 + FGTS e quero visitar sábado!&rdquo;
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5 text-[10px]">
                    <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-semibold text-emerald-300">Intenção: VISITA</span>
                    <span className="rounded bg-red-500/20 px-2 py-0.5 font-semibold text-red-300">Urgência: ALTA</span>
                    <span className="rounded bg-sky-500/20 px-2 py-0.5 font-semibold text-sky-300">FGTS: Sim</span>
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-zinc-900/70 p-4">
                  <p className="text-xs font-semibold text-white">Resposta pronta + Proposta Comercial PDF</p>
                  <p className="mt-2 text-[11px] leading-relaxed text-zinc-300">
                    &ldquo;Oi! Com renda de R$ 6.500 + FGTS você já se enquadra no Vila Nova com entrada facilitada. Posso confirmar sua visita ao decorado sábado às 10h?&rdquo;
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px]">
                    <span className="text-zinc-400">Proposta PDF · Unid. 201</span>
                    <span className="rounded bg-primary/20 px-2 py-0.5 font-semibold text-red-300">Pronta p/ WhatsApp</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Slide 8: Crédito & Repasse (CCA) */}
            <div className="w-full shrink-0 p-5 text-left sm:p-6">
              <div className="grid gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-white">
                      <Landmark className="size-4 text-primary" /> Painel do Correspondente Bancário (CCA)
                    </p>
                    <p className="text-xs text-zinc-400">Análise de crédito, aprovação Caixa/bancos, chat interno e kanban de repasses</p>
                  </div>
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    7 repasses ativos · R$ 2,14 M
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    {
                      fase: "Análise de Crédito",
                      cor: "bg-sky-500",
                      itens: [
                        { cli: "Olívia Rezende", un: "Vila Nova · 202", banco: "Caixa · R$ 210 mil" },
                        { cli: "Marcos Vinícius", un: "Vila Nova · 304", banco: "Itaú · R$ 265 mil" },
                      ],
                    },
                    {
                      fase: "Aprovado · Contrato",
                      cor: "bg-amber-500",
                      itens: [{ cli: "Paulo Sérgio Matos", un: "Vila Nova · 103", banco: "Caixa · FGTS R$ 32 mil" }],
                    },
                    {
                      fase: "Repasse Liquidado",
                      cor: "bg-emerald-500",
                      itens: [
                        { cli: "Carla Mendonça", un: "Vila Nova · 101", banco: "Liquidado · 100%" },
                        { cli: "Diego Santana", un: "Vila Nova · 301", banco: "Liquidado · 100%" },
                      ],
                    },
                  ].map((col) => (
                    <div key={col.fase} className="rounded-xl border border-white/10 bg-zinc-900/70 p-3">
                      <div className="mb-2 flex items-center gap-2">
                        <span className={`size-2 rounded-full ${col.cor}`} />
                        <span className="text-xs font-semibold text-white">{col.fase}</span>
                      </div>
                      <div className="grid gap-2">
                        {col.itens.map((it) => (
                          <div key={it.cli} className="rounded-lg border border-white/10 bg-zinc-950/70 p-2.5">
                            <p className="text-xs font-medium text-white">{it.cli}</p>
                            <p className="text-[10px] text-zinc-400">{it.un}</p>
                            <p className="mt-1 text-[10px] font-semibold text-emerald-300">{it.banco}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Slide 9: Comissões & Lotes */}
            <div className="w-full shrink-0 p-5 text-left sm:p-6">
              <div className="grid gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-white">
                      <Wallet className="size-4 text-primary" /> Gestão de Comissões &amp; Lotes de Pagamento
                    </p>
                    <p className="text-xs text-zinc-400">Regras automáticas por empreendimento, divisão corretor/imobiliária e fechamento de lotes</p>
                  </div>
                  <span className="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                    Lote #2026-12 · R$ 48.920
                  </span>
                </div>
                <div className="grid gap-2 text-xs">
                  {[
                    { beneficiario: "Carlos Eduardo Silva (Corretor)", venda: "Vila Nova · Un. 101", regra: "2,5% VGV", valor: "R$ 6.225,00", status: "PAGA", cor: "bg-emerald-500/20 text-emerald-300" },
                    { beneficiario: "NT Imóveis Parceira (Imobiliária)", venda: "Vila Nova · Un. 104", regra: "4,0% VGV", valor: "R$ 12.760,00", status: "LIBERADA", cor: "bg-sky-500/20 text-sky-300" },
                    { beneficiario: "Fernanda Rocha (Corretor)", venda: "Vila Nova · Un. 301", regra: "2,5% VGV", valor: "R$ 6.600,00", status: "EM LOTE", cor: "bg-amber-500/20 text-amber-300" },
                  ].map((c) => (
                    <div key={c.beneficiario} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-zinc-900/70 px-3.5 py-2.5">
                      <div>
                        <p className="font-semibold text-white">{c.beneficiario}</p>
                        <p className="text-[11px] text-zinc-400">{c.venda} · {c.regra}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-white">{c.valor}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${c.cor}`}>{c.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Slide 10: Imóveis Avulsos & XML Portais */}
            <div className="w-full shrink-0 p-5 text-left sm:p-6">
              <div className="grid gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-white">
                      <Home className="size-4 text-primary" /> Carteira de Imóveis Avulsos + XML Portais
                    </p>
                    <p className="text-xs text-zinc-400">Venda e locação de terceiros integrados em tempo real com ZAP, VivaReal e OLX (VRSync)</p>
                  </div>
                  <span className="rounded-md border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 font-mono text-[10px] text-sky-300">
                    /api/portais/xml/sua-imobiliaria
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    { cod: "AV-101", titulo: "Apto Vista Mar Atalaia", tipo: "Venda · 3q · 92m²", preco: "R$ 485.000", xml: "ZAP · VivaReal · OLX" },
                    { cod: "AV-102", titulo: "Casa Condomínio Jardins", tipo: "Venda · 4q · 180m²", preco: "R$ 890.000", xml: "ZAP · VivaReal · OLX" },
                    { cod: "AV-103", titulo: "Studio Mobiliado Centro", tipo: "Locação · 1q · 38m²", preco: "R$ 2.150/mês", xml: "Vitrine + Portais" },
                  ].map((im) => (
                    <div key={im.cod} className="rounded-xl border border-white/10 bg-zinc-900/70 p-3.5">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-mono text-zinc-400">{im.cod}</span>
                        <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-semibold text-emerald-300">Publicado</span>
                      </div>
                      <p className="mt-1.5 text-xs font-bold text-white">{im.titulo}</p>
                      <p className="text-[11px] text-zinc-400">{im.tipo}</p>
                      <p className="mt-2 text-xs font-bold text-red-300">{im.preco}</p>
                      <p className="mt-1 text-[10px] text-zinc-400">{im.xml}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Slide 11: Roleta & Webhooks */}
            <div className="w-full shrink-0 p-5 text-left sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-zinc-900/70 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-white">
                    <Repeat className="size-3.5 text-primary" /> Roleta Automática de Leads
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-400">Distribuição justa por empreendimento, origem e SLA de atendimento</p>
                  <div className="mt-3 grid gap-2 text-xs">
                    {[
                      { fila: "Fila Meta Ads · Vila Nova", corretores: "6 corretores ativos", hoje: "18 leads hoje" },
                      { fila: "Fila Vitrine Pública", corretores: "4 corretores ativos", hoje: "9 leads hoje" },
                    ].map((f) => (
                      <div key={f.fila} className="rounded-lg border border-white/5 bg-zinc-950/70 p-2.5">
                        <p className="font-medium text-white">{f.fila}</p>
                        <div className="mt-1 flex justify-between text-[10px] text-zinc-400">
                          <span>{f.corretores}</span>
                          <span className="font-semibold text-emerald-300">{f.hoje}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-zinc-900/70 p-4">
                  <p className="text-xs font-semibold text-white">Webhooks + Importador CSV</p>
                  <p className="mt-1 text-[11px] text-zinc-400">Receba leads de Meta Ads, Google, RD Station ou suba planilhas sem duplicar</p>
                  <div className="mt-3 grid gap-2 text-[11px]">
                    <div className="flex items-center justify-between rounded-lg border border-white/5 bg-zinc-950/70 px-3 py-2">
                      <span className="text-zinc-200">Webhook Meta Lead Ads</span>
                      <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-300">200 OK</span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-white/5 bg-zinc-950/70 px-3 py-2">
                      <span className="text-zinc-200">Deduplicação CPF / Telefone</span>
                      <span className="rounded bg-sky-500/20 px-2 py-0.5 text-[10px] text-sky-300">Ativa</span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-white/5 bg-zinc-950/70 px-3 py-2">
                      <span className="text-zinc-200">Vencimento automático (SLA)</span>
                      <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] text-amber-300">Redistribui</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Slide 12: Relatórios & Exportação Excel */}
            <div className="w-full shrink-0 p-5 text-left sm:p-6">
              <div className="grid gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-white">
                      <FileSpreadsheet className="size-4 text-primary" /> Relatórios Gerenciais &amp; Exportação Excel
                    </p>
                    <p className="text-xs text-zinc-400">Funil completo de conversão, origem de leads, VGV e exportação CSV em 1 clique</p>
                  </div>
                  <span className="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                    Exportar CSV / Excel
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-4">
                  {[
                    { etapa: "Leads recebidos", qtd: "412", pct: "100%" },
                    { etapa: "Visitas realizadas", qtd: "128", pct: "31%" },
                    { etapa: "Pré-cadastros CCA", qtd: "54", pct: "13%" },
                    { etapa: "Vendas fechadas", qtd: "19", pct: "4,6%" },
                  ].map((e) => (
                    <div key={e.etapa} className="rounded-xl border border-white/10 bg-zinc-900/70 p-3.5">
                      <p className="text-[11px] text-zinc-400">{e.etapa}</p>
                      <p className="mt-1 text-xl font-bold text-white">{e.qtd}</p>
                      <p className="mt-0.5 text-[11px] font-semibold text-emerald-400">{e.pct} do funil</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Slide 13: PDV · Plantão */}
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
