"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDownCircle, ArrowUpCircle, CheckCircle2, Plus, Wallet } from "lucide-react";
import { toast } from "sonner";
import { formatarMoeda } from "@/lib/format";
import { baixarLancamentoAction, criarLancamentoAction } from "@/app/actions/operacional";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface LancamentoUI {
  id: string;
  tipo: string;
  categoria: string;
  descricao: string;
  valor: number;
  vencimento: string;
  pagoEm: string | null;
  status: string;
  contaBancaria: string | null;
}

export function PainelFinanceiro({
  resumo,
  itens,
}: {
  resumo: {
    receitasPagas: number;
    receitasAbertas: number;
    despesasPagas: number;
    despesasAbertas: number;
    saldoRealizado: number;
    saldoPrevisto: number;
  };
  itens: LancamentoUI[];
}) {
  const router = useRouter();
  const [filtro, setFiltro] = useState<"TODOS" | "RECEITA" | "DESPESA">("TODOS");
  const [pendente, startTransition] = useTransition();

  const visiveis = itens.filter((i) => filtro === "TODOS" || i.tipo === filtro);

  function criar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const r = await criarLancamentoAction(fd);
      if (!r.ok) return void toast.error(r.erro);
      toast.success("Lançamento financeiro registrado!");
      form.reset();
      router.refresh();
    });
  }

  function baixar(id: string) {
    startTransition(async () => {
      const r = await baixarLancamentoAction(id);
      if (!r.ok) return void toast.error(r.erro);
      toast.success("Lançamento baixado como PAGO!");
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <Wallet className="size-6 text-primary" />
          Financeiro Interno (Contas a Pagar / Receber)
        </h1>
        <p className="text-sm text-muted-foreground">
          Controle receitas, comissões a receber, despesas da imobiliária (tráfego pago, aluguel, ferramentas) e saldo de caixa.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-emerald-500/30 bg-emerald-500/[0.04]">
          <CardHeader className="pb-1">
            <CardDescription>Receitas Recebidas</CardDescription>
            <CardTitle className="text-xl text-emerald-600 dark:text-emerald-400">{formatarMoeda(resumo.receitasPagas)}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">A receber: {formatarMoeda(resumo.receitasAbertas)}</CardContent>
        </Card>
        <Card className="border-destructive/30 bg-destructive/[0.04]">
          <CardHeader className="pb-1">
            <CardDescription>Despesas Pagas</CardDescription>
            <CardTitle className="text-xl text-destructive">{formatarMoeda(resumo.despesasPagas)}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">A pagar: {formatarMoeda(resumo.despesasAbertas)}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1">
            <CardDescription>Saldo Realizado (Caixa)</CardDescription>
            <CardTitle className="text-xl">{formatarMoeda(resumo.saldoRealizado)}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">Recebido − Pago</CardContent>
        </Card>
        <Card className="border-primary/30 bg-primary/[0.04]">
          <CardHeader className="pb-1">
            <CardDescription>Saldo Previsto</CardDescription>
            <CardTitle className="text-xl text-primary">{formatarMoeda(resumo.saldoPrevisto)}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">Incluindo lançamentos em aberto</CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-4 h-fit">
          <CardHeader>
            <CardTitle className="text-base">Novo lançamento</CardTitle>
            <CardDescription>Adicione uma conta a pagar ou a receber.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={criar} className="grid gap-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="grid gap-1">
                  <Label className="text-xs">Tipo</Label>
                  <select name="tipo" className="h-9 rounded-md border bg-background px-2 text-sm">
                    <option value="RECEITA">Receita (A receber)</option>
                    <option value="DESPESA">Despesa (A pagar)</option>
                  </select>
                </div>
                <div className="grid gap-1">
                  <Label className="text-xs">Categoria *</Label>
                  <Input name="categoria" required placeholder="Ex.: Tráfego Pago" />
                </div>
              </div>
              <div className="grid gap-1">
                <Label className="text-xs">Descrição *</Label>
                <Input name="descricao" required placeholder="Ex.: Meta Ads Campanha Dezembro" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="grid gap-1">
                  <Label className="text-xs">Valor (R$) *</Label>
                  <Input name="valor" inputMode="decimal" required placeholder="1500" />
                </div>
                <div className="grid gap-1">
                  <Label className="text-xs">Vencimento *</Label>
                  <Input name="vencimento" type="date" required />
                </div>
              </div>
              <div className="grid gap-1">
                <Label className="text-xs">Conta / Banco (opcional)</Label>
                <Input name="contaBancaria" placeholder="Ex.: Inter PJ / Itaú" />
              </div>
              <Button type="submit" disabled={pendente} className="gap-1.5">
                <Plus className="size-4" /> Salvar lançamento
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="grid content-start gap-3 lg:col-span-8">
          <div className="flex gap-1.5 text-xs">
            {(["TODOS", "RECEITA", "DESPESA"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFiltro(f)}
                className={`rounded-full px-3 py-1 font-medium ${
                  filtro === f ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}
              >
                {f === "TODOS" ? "Todos" : f === "RECEITA" ? "Contas a Receber" : "Contas a Pagar"}
              </button>
            ))}
          </div>

          {visiveis.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">Nenhum lançamento financeiro encontrado.</CardContent>
            </Card>
          ) : (
            visiveis.map((i) => {
              const ehReceita = i.tipo === "RECEITA";
              return (
                <Card key={i.id}>
                  <CardContent className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-sm">
                    <div className="flex items-start gap-2.5">
                      {ehReceita ? (
                        <ArrowUpCircle className="mt-0.5 size-4 text-emerald-600" />
                      ) : (
                        <ArrowDownCircle className="mt-0.5 size-4 text-destructive" />
                      )}
                      <div>
                        <p className="font-semibold">{i.descricao}</p>
                        <p className="text-xs text-muted-foreground">
                          {i.categoria} · Venc.: {new Date(i.vencimento).toLocaleDateString("pt-BR")}
                          {i.contaBancaria ? ` · ${i.contaBancaria}` : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`font-bold tabular-nums ${ehReceita ? "text-emerald-600 dark:text-emerald-400" : "text-destructive"}`}>
                        {ehReceita ? "+" : "-"} {formatarMoeda(i.valor)}
                      </span>
                      {i.status === "PAGO" ? (
                        <Badge variant="secondary" className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                          Pago
                        </Badge>
                      ) : (
                        <Button size="sm" variant="outline" disabled={pendente} onClick={() => baixar(i.id)} className="h-7 gap-1 text-xs">
                          <CheckCircle2 className="size-3.5 text-emerald-600" /> Baixar
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
