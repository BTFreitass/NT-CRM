"use client";

import { useState } from "react";
import { simularFinanciamento } from "@/modules/financeiro/simulador";
import { formatarMoeda } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const num = (v: string) => Number(v.replace(/\./g, "").replace(",", ".")) || 0;

/** Simulador de financiamento: renda → prestação máxima → valor financiável → imóvel possível. */
export function Simulador() {
  const [v, setV] = useState({ renda: "6.000", entrada: "20.000", fgts: "15.000", subsidio: "0", taxaAnual: "8,16", prazoMeses: "360", comprometimento: "30", valorImovel: "" });
  const [sistema, setSistema] = useState<"PRICE" | "SAC">("PRICE");
  const r = simularFinanciamento({
    renda: num(v.renda),
    entrada: num(v.entrada),
    fgts: num(v.fgts),
    subsidio: num(v.subsidio),
    taxaAnual: num(v.taxaAnual),
    prazoMeses: Math.max(1, Math.round(num(v.prazoMeses))),
    comprometimento: num(v.comprometimento) || 30,
    sistema,
    valorImovel: num(v.valorImovel) || undefined,
  });
  const campo = (k: keyof typeof v, rotulo: string) => (
    <div className="grid gap-1">
      <Label htmlFor={`sim-${k}`} className="text-xs">
        {rotulo}
      </Label>
      <Input id={`sim-${k}`} inputMode="decimal" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
    </div>
  );
  return (
    <div className="grid gap-4">
      <div className="flex gap-2">
        {(["PRICE", "SAC"] as const).map((s) => (
          <button key={s} type="button" onClick={() => setSistema(s)} className={cn("rounded-md border px-3 py-1 text-sm", sistema === s && "border-primary bg-primary text-primary-foreground")}>
            {s}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {campo("renda", "Renda familiar (R$)")}
        {campo("comprometimento", "Comprometimento (%)")}
        {campo("taxaAnual", "Taxa (% a.a.)")}
        {campo("prazoMeses", "Prazo (meses)")}
        {campo("entrada", "Entrada (R$)")}
        {campo("fgts", "FGTS (R$)")}
        {campo("subsidio", "Subsídio (R$)")}
        {campo("valorImovel", "Valor do imóvel (opcional)")}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-md bg-muted/60 p-3">
          <p className="text-xs text-muted-foreground">Prestação máxima{sistema === "SAC" ? " (1ª)" : ""}</p>
          <p className="text-xl font-semibold">{formatarMoeda(r.prestacaoMaxima)}</p>
        </div>
        <div className="rounded-md bg-muted/60 p-3">
          <p className="text-xs text-muted-foreground">Valor financiável</p>
          <p className="text-xl font-semibold" data-testid="sim-financiavel">
            {formatarMoeda(r.financiavel)}
          </p>
        </div>
        <div className="rounded-md bg-primary/10 p-3">
          <p className="text-xs text-muted-foreground">Imóvel compatível (financiado + recursos próprios)</p>
          <p className="text-xl font-semibold">{formatarMoeda(r.imovelPossivel)}</p>
        </div>
      </div>
      {r.comparacao && (
        <p className={cn("rounded-md p-3 text-sm", r.comparacao.cabeNaRenda ? "bg-green-600/10" : "bg-destructive/10")}>
          Para o imóvel informado: financiar {formatarMoeda(r.comparacao.necessarioFinanciar)}, prestação {formatarMoeda(r.comparacao.prestacao)}.{" "}
          {r.comparacao.cabeNaRenda ? "Cabe na renda." : `Não cabe na renda: faltam ${formatarMoeda(r.comparacao.faltaEntrada)} de entrada (ou mais renda/prazo).`}
        </p>
      )}
      <p className="text-xs text-muted-foreground">Simulação de referência. As condições finais dependem da análise do banco.</p>
    </div>
  );
}
