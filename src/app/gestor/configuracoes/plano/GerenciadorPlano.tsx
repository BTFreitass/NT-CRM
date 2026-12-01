"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Check, CreditCard, ShieldAlert } from "lucide-react";
import type { StatusAssinatura, StatusFatura } from "@/generated/prisma/enums";
import { PLANOS_SAAS, ehIlimitado, percentualUso } from "@/modules/saas/planos.regras";
import { formatarData, formatarMoeda } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { alterarPlanoAction, pagarFaturaAction, verificarInadimplenciaAction } from "./actions";

type FaturaUI = {
  id: string;
  competencia: string;
  plano: string;
  valor: number;
  vencimento: string;
  status: StatusFatura;
  pagoEm: string | null;
};

export function GerenciadorPlano({
  planoAtual,
  statusAssinatura,
  bloqueadaMotivo,
  trialAte,
  uso,
  limites,
  faturas,
}: {
  planoAtual: string;
  statusAssinatura: StatusAssinatura;
  bloqueadaMotivo: string | null;
  trialAte: string | null;
  uso: { usuarios: number; leads: number; empreendimentos: number };
  limites: { usuarios: number; leads: number; empreendimentos: number };
  faturas: FaturaUI[];
}) {
  const [pendente, startTransition] = useTransition();

  function trocarPlano(codigo: string) {
    startTransition(async () => {
      const r = await alterarPlanoAction(codigo);
      if (!r.ok) {
        toast.error(r.erro);
        return;
      }
      toast.success("Plano atualizado com sucesso!");
    });
  }

  function confirmarPagamento(faturaId: string) {
    startTransition(async () => {
      const r = await pagarFaturaAction(faturaId);
      if (!r.ok) {
        toast.error(r.erro);
        return;
      }
      toast.success("Pagamento registrado e assinatura regularizada!");
    });
  }

  const metricas = [
    { label: "Usuários ativos", atual: uso.usuarios, limite: limites.usuarios },
    { label: "Leads cadastrados", atual: uso.leads, limite: limites.leads },
    { label: "Empreendimentos ativos", atual: uso.empreendimentos, limite: limites.empreendimentos },
  ];

  return (
    <div className="grid gap-6">
      {bloqueadaMotivo && (
        <Alert variant="destructive">
          <ShieldAlert className="size-4" />
          <AlertDescription>
            Assinatura com restrição: {bloqueadaMotivo} Regularize a fatura em aberto abaixo para liberar todos os recursos.
          </AlertDescription>
        </Alert>
      )}

      {/* Consumo vs Limites */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              Consumo do plano atual
              <Badge variant={statusAssinatura === "INADIMPLENTE" ? "destructive" : "default"}>{statusAssinatura}</Badge>
            </CardTitle>
            <CardDescription>
              {trialAte ? `Período de avaliação até ${formatarData(new Date(trialAte))}.` : "Limites configurados para a sua empresa."}
            </CardDescription>
          </div>
          <Button
            size="sm"
            variant="outline"
            disabled={pendente}
            onClick={() =>
              startTransition(async () => {
                const r = await verificarInadimplenciaAction();
                if (!r.ok) toast.error(r.erro);
                else toast.info(`Verificação concluída (${r.data.vencidas} fatura(s) marcada(s) como vencida).`);
              })
            }
          >
            Verificar cobranças
          </Button>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          {metricas.map((m) => {
            const pct = percentualUso(m.atual, m.limite);
            return (
              <div key={m.label} className="grid gap-1.5 rounded-md border p-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{m.label}</span>
                  <span className="font-semibold">
                    {m.atual} / {ehIlimitado(m.limite) ? "Ilimitado" : m.limite}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full transition-all ${pct >= 90 ? "bg-destructive" : "bg-primary"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Catálogo de Planos */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {PLANOS_SAAS.map((p) => {
          const ativo = p.codigo === planoAtual;
          return (
            <Card key={p.codigo} className={ativo ? "border-primary bg-primary/5" : ""}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-base">
                  {p.nome}
                  {ativo && <Badge>Atual</Badge>}
                </CardTitle>
                <CardDescription>{p.descricao}</CardDescription>
                <p className="pt-2 text-2xl font-bold">
                  {p.valorMensal === 0 ? "Grátis" : `${formatarMoeda(p.valorMensal)}/mês`}
                </p>
              </CardHeader>
              <CardContent className="grid gap-4">
                <ul className="grid gap-1.5 text-xs text-muted-foreground">
                  {p.destaques.map((d) => (
                    <li key={d} className="flex items-center gap-1.5">
                      <Check className="size-3.5 text-emerald-600" /> {d}
                    </li>
                  ))}
                </ul>
                <Button
                  size="sm"
                  variant={ativo ? "secondary" : "default"}
                  disabled={pendente || ativo}
                  onClick={() => trocarPlano(p.codigo)}
                >
                  {ativo ? "Plano ativo" : "Selecionar plano"}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Faturas */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CreditCard className="size-4" /> Faturas e histórico de cobrança
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2">
          {faturas.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma fatura emitida ainda. Selecione um plano pago acima para gerar a cobrança.</p>
          ) : (
            faturas.map((f) => (
              <div key={f.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm">
                <div>
                  <p className="font-medium">
                    {f.plano} · Competência {f.competencia}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Vencimento {formatarData(new Date(f.vencimento))}
                    {f.pagoEm ? ` · Pago em ${formatarData(new Date(f.pagoEm))}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{formatarMoeda(f.valor)}</span>
                  <Badge variant={f.status === "PAGA" ? "default" : f.status === "VENCIDA" ? "destructive" : "secondary"}>
                    {f.status}
                  </Badge>
                  {(f.status === "ABERTA" || f.status === "VENCIDA") && (
                    <Button size="sm" variant="outline" disabled={pendente} onClick={() => confirmarPagamento(f.id)}>
                      Confirmar pagamento
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
