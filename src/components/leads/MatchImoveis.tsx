"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, CheckSquare, Home, MessageCircle, Scale, Sparkles, Square } from "lucide-react";
import { formatarMoeda } from "@/lib/format";
import type { ResultadoMatchImovel } from "@/modules/match/match.regras";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface MatchImoveisProps {
  empresaSlug: string | null;
  nomeLead: string;
  telefone: string | null;
  rendaFamiliar: number | null;
  valorMaximoSugerido: number | null;
  sugestoes: ResultadoMatchImovel[];
}

export function MatchImoveis({
  empresaSlug,
  nomeLead,
  telefone,
  rendaFamiliar,
  valorMaximoSugerido,
  sugestoes,
}: MatchImoveisProps) {
  const [selecionados, setSelecionados] = useState<string[]>([]);

  if (sugestoes.length === 0) return null;

  const primeiroNome = nomeLead.split(" ")[0];
  const foneLimpo = telefone ? telefone.replace(/\D/g, "") : "";
  const waBase = foneLimpo ? `https://wa.me/${foneLimpo.startsWith("55") ? foneLimpo : `55${foneLimpo}`}` : null;

  function toggleSelecao(chave: string) {
    setSelecionados((atual) => {
      if (atual.includes(chave)) return atual.filter((c) => c !== chave);
      if (atual.length >= 3) return atual;
      return [...atual, chave];
    });
  }

  const compararPath =
    empresaSlug && selecionados.length >= 2
      ? `/comparar/${empresaSlug}?itens=${encodeURIComponent(selecionados.join(","))}`
      : null;

  function abrirComparativoWhatsApp() {
    if (!waBase || !compararPath) return;
    const urlAbsoluta = `${window.location.origin}${compararPath}`;
    const texto = `Olá ${primeiroNome}! Montei um comparativo lado a lado com ${selecionados.length} ótimas opções de imóveis para você comparar valor, m² e parcela:\n${urlAbsoluta}`;
    window.open(`${waBase}?text=${encodeURIComponent(texto)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <Card className="border-primary/25 bg-gradient-to-br from-primary/[0.03] to-transparent">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="size-4 text-primary" />
              Match Inteligente de Imóveis
            </CardTitle>
            <CardDescription>
              {rendaFamiliar && valorMaximoSugerido
                ? `Com renda de ${formatarMoeda(rendaFamiliar)}, o poder de compra estimado é de até ${formatarMoeda(valorMaximoSugerido)} (parcela até 30% da renda).`
                : "Informe a renda familiar do lead na aba Dados para refinar o cálculo de poder de compra e parcela."}
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {compararPath && (
              <>
                <Button asChild size="sm" variant="secondary" className="h-7 gap-1.5 text-xs">
                  <Link href={compararPath} target="_blank">
                    <Scale className="size-3.5" /> Comparar ({selecionados.length})
                  </Link>
                </Button>
                {waBase && (
                  <Button size="sm" className="h-7 gap-1.5 text-xs" onClick={abrirComparativoWhatsApp}>
                    <MessageCircle className="size-3.5" /> Enviar comparativo
                  </Button>
                )}
              </>
            )}
            <Badge variant="secondary" className="text-xs">
              {sugestoes.length} opções compatíveis
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {sugestoes.map((s) => {
            const chave = `${s.tipo}:${s.id}`;
            const marcado = selecionados.includes(chave);
            const textoWa = `Olá ${primeiroNome}! Separei uma ótima opção para você: *${s.titulo}* (${s.subtitulo}) por ${formatarMoeda(s.valor)} — com parcela estimada a partir de ${formatarMoeda(s.parcelaEstimada)}/mês. Posso te enviar as fotos e a simulação completa?`;
            const scoreCor =
              s.scoreMatch >= 80
                ? "bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-400"
                : s.scoreMatch >= 60
                  ? "bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-400"
                  : "bg-muted text-muted-foreground";

            return (
              <div
                key={chave}
                className={`flex flex-col justify-between rounded-lg border bg-card p-3.5 text-sm shadow-xs transition-colors ${
                  marcado ? "border-primary ring-1 ring-primary/30" : ""
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                      {s.tipo === "LANCAMENTO" ? <Building2 className="size-3.5 text-primary" /> : <Home className="size-3.5 text-primary" />}
                      {s.tipo === "LANCAMENTO" ? "Lançamento" : "Avulso"}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${scoreCor}`}>
                        {s.scoreMatch}% match
                      </span>
                      {empresaSlug && (
                        <button
                          type="button"
                          onClick={() => toggleSelecao(chave)}
                          title="Selecionar para comparativo lado a lado (2 a 3 imóveis)"
                          className="text-muted-foreground hover:text-primary"
                        >
                          {marcado ? <CheckSquare className="size-4 text-primary" /> : <Square className="size-4" />}
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-1.5 font-semibold leading-snug">{s.titulo}</p>
                  <p className="text-xs text-muted-foreground">{s.subtitulo}</p>

                  <div className="mt-3 flex items-baseline justify-between gap-2 border-t pt-2.5">
                    <div>
                      <p className="text-[11px] text-muted-foreground">Valor</p>
                      <p className="font-bold text-foreground">{formatarMoeda(s.valor)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] text-muted-foreground">Parcela est.</p>
                      <p className="font-semibold text-primary">{formatarMoeda(s.parcelaEstimada)}/mês</p>
                    </div>
                  </div>

                  {s.motivos.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {s.motivos.slice(0, 2).map((m) => (
                        <span key={m} className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                          {m}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {waBase && (
                  <Button asChild size="sm" variant="outline" className="mt-3 w-full gap-1.5 text-xs">
                    <a href={`${waBase}?text=${encodeURIComponent(textoWa)}`} target="_blank" rel="noreferrer">
                      <MessageCircle className="size-3.5 text-emerald-600" />
                      Enviar opção no WhatsApp
                    </a>
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
