"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, PiggyBank, Sparkles } from "lucide-react";
import { formatarMoeda } from "@/lib/format";
import { Button } from "@/components/ui/button";

const PRESETS = [
  { label: "CV CRM + Site", valor: 1800 },
  { label: "Kenlo / Vista + Site", valor: 1050 },
  { label: "CRM básico + Portal", valor: 650 },
];

export function CalculadoraEconomia() {
  const [usuarios, setUsuarios] = useState(18);
  const [gastoAtual, setGastoAtual] = useState(1400);

  // Recomenda automaticamente o plano ideal do NT CRM (preço Fundadores 12 meses)
  const plano =
    usuarios <= 15
      ? { nome: "Starter (Fundadores)", valor: 149, normal: 249 }
      : usuarios <= 50
        ? { nome: "Profissional (Fundadores)", valor: 349, normal: 499 }
        : { nome: "Ilimitado (Fundadores)", valor: 599, normal: 899 };

  const economiaMensal = Math.max(0, gastoAtual - plano.valor);
  const economiaAnual = economiaMensal * 12;

  return (
    <div className="mx-auto mt-10 max-w-4xl overflow-hidden rounded-2xl border border-primary/30 bg-card shadow-lg">
      <div className="grid lg:grid-cols-12">
        {/* Controles */}
        <div className="grid gap-5 p-6 lg:col-span-7">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Calculator className="size-3.5" /> Calculadora de Economia
            </span>
            <h3 className="mt-2 text-lg font-bold sm:text-xl">
              Quanto sua imobiliária economiza no NT CRM?
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Ajuste o tamanho da sua equipe e o que você gasta hoje com CRM + site/ferramentas.
            </p>
          </div>

          <div className="grid gap-2">
            <div className="flex items-center justify-between text-xs font-medium">
              <label htmlFor="slider-usuarios">Tamanho da equipe (corretores + gestores)</label>
              <span className="rounded bg-muted px-2 py-0.5 font-bold text-foreground">
                {usuarios >= 100 ? "100+ usuários" : `${usuarios} usuários`}
              </span>
            </div>
            <input
              id="slider-usuarios"
              type="range"
              min={3}
              max={100}
              step={1}
              value={usuarios}
              onChange={(e) => setUsuarios(Number(e.target.value))}
              className="h-2 w-full cursor-pointer accent-primary"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>3</span>
              <span>15 (Starter)</span>
              <span>50 (Profissional)</span>
              <span>100+ (Ilimitado)</span>
            </div>
          </div>

          <div className="grid gap-2">
            <div className="flex items-center justify-between text-xs font-medium">
              <label htmlFor="slider-gasto">Quanto você gasta hoje por mês (CRM + site/extras)</label>
              <span className="rounded bg-muted px-2 py-0.5 font-bold text-foreground">
                {formatarMoeda(gastoAtual)}/mês
              </span>
            </div>
            <input
              id="slider-gasto"
              type="range"
              min={300}
              max={4000}
              step={50}
              value={gastoAtual}
              onChange={(e) => setGastoAtual(Number(e.target.value))}
              className="h-2 w-full cursor-pointer accent-primary"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setGastoAtual(p.valor)}
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] transition-colors ${
                    gastoAtual === p.valor
                      ? "border-primary bg-primary/10 font-semibold text-primary"
                      : "bg-background text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  {p.label} (~{formatarMoeda(p.valor)})
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Resultado */}
        <div
          className="flex flex-col justify-between gap-4 border-t border-zinc-800 bg-[#0b0c10] p-6 text-white lg:col-span-5 lg:border-t-0 lg:border-l"
          style={{
            backgroundImage: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(227, 38, 28, 0.22), transparent 75%)",
          }}
        >
          <div>
            <p className="text-xs font-medium text-zinc-400">Plano recomendado para você</p>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <p className="text-base font-bold text-white">{plano.nome}</p>
              <span className="text-lg font-extrabold text-primary">{formatarMoeda(plano.valor)}/mês</span>
            </div>
            <p className="text-[11px] text-zinc-400">
              Preço fixo por 1 ano (10 primeiras) · Normal após: {formatarMoeda(plano.normal)}/mês
            </p>

            <div className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                <PiggyBank className="size-4" /> Sua economia em 12 meses
              </p>
              <p className="mt-1 text-3xl font-extrabold tracking-tight text-emerald-400">
                {formatarMoeda(economiaAnual)}
              </p>
              <p className="mt-1 text-[11px] text-emerald-200/80">
                {economiaMensal > 0
                  ? `${formatarMoeda(economiaMensal)}/mês a menos + R$ 0 de taxa de implantação + Vitrine Pública e IA inclusas.`
                  : "Todos os 6 painéis, Vitrine Pública, Match Inteligente e IA já inclusos."}
              </p>
            </div>
          </div>

          <div className="grid gap-2">
            <Button asChild size="sm" className="w-full">
              <Link href="/cadastro">
                Garantir esse valor por 1 ano <ArrowRight className="size-4" />
              </Link>
            </Button>
            <p className="flex items-center justify-center gap-1 text-[10px] text-zinc-400">
              <Sparkles className="size-3 text-primary" /> 14 dias grátis · sem cartão de crédito
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
