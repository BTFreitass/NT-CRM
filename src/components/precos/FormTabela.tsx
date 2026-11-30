"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { salvarTabelaAction } from "@/app/actions/precos";
import { NOME_SERIE } from "@/modules/reservas/condicao";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

type Serie = { tipo: keyof typeof NOME_SERIE; percentual: string; parcelas: string; inicioMeses: string; intervaloMeses: string };
export type DadosTabela = {
  id: string;
  empreendimentoId: string;
  nome: string;
  vigenciaInicio: string;
  vigenciaFim: string;
  indexador: string;
  descontoMaximo: string;
  ativa: boolean;
  series: Serie[];
};

const SERIES_PADRAO: Serie[] = [
  { tipo: "SINAL", percentual: "5", parcelas: "1", inicioMeses: "0", intervaloMeses: "1" },
  { tipo: "MENSAL", percentual: "10", parcelas: "36", inicioMeses: "1", intervaloMeses: "1" },
  { tipo: "INTERMEDIARIA", percentual: "5", parcelas: "3", inicioMeses: "6", intervaloMeses: "6" },
  { tipo: "FINANCIAMENTO", percentual: "80", parcelas: "1", inicioMeses: "40", intervaloMeses: "1" },
];
const sel = "h-9 w-full rounded-md border border-input bg-background px-2 text-sm shadow-xs";

export function FormTabela({ atual, empreendimentos }: { atual?: DadosTabela; empreendimentos: { id: string; nome: string }[] }) {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const [f, setF] = useState<DadosTabela>(
    atual ?? {
      id: "",
      empreendimentoId: empreendimentos[0]?.id ?? "",
      nome: "",
      vigenciaInicio: new Date().toISOString().slice(0, 10),
      vigenciaFim: "",
      indexador: "INCC",
      descontoMaximo: "0",
      ativa: true,
      series: SERIES_PADRAO,
    },
  );
  const [pendente, startTransition] = useTransition();
  const soma = f.series.reduce((a, s) => a + (Number(s.percentual.replace(",", ".")) || 0), 0);
  const setSerie = (i: number, k: keyof Serie, v: string) => setF({ ...f, series: f.series.map((s, j) => (j === i ? { ...s, [k]: v } : s)) });

  function salvar() {
    startTransition(async () => {
      const { id, ...d } = f;
      const r = await salvarTabelaAction(atual ? id : null, {
        ...d,
        descontoMaximo: d.descontoMaximo.replace(",", "."),
        series: d.series.map((s) => ({ ...s, percentual: s.percentual.replace(",", ".") })),
      });
      if (!r.ok) return void toast.error(r.erro);
      toast.success(atual ? "Tabela atualizada." : "Tabela criada. Agora defina os preços das unidades.");
      setAberto(false);
      if (!atual) router.push(`/gestor/tabelas-preco/${r.data}`);
      else router.refresh();
    });
  }

  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>
        {atual ? (
          <Button variant="outline" size="sm">
            <Pencil /> Editar tabela
          </Button>
        ) : (
          <Button>
            <Plus /> Nova tabela
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{atual ? "Editar tabela de preço" : "Nova tabela de preço"}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="t-emp">Empreendimento</Label>
              <select id="t-emp" className={sel} value={f.empreendimentoId} disabled={!!atual} onChange={(e) => setF({ ...f, empreendimentoId: e.target.value })}>
                {empreendimentos.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nome}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="t-nome">Nome</Label>
              <Input id="t-nome" placeholder="Tabela Janeiro/2027" value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="grid gap-1.5">
              <Label htmlFor="t-ini">Vigência: início</Label>
              <Input id="t-ini" type="date" value={f.vigenciaInicio} onChange={(e) => setF({ ...f, vigenciaInicio: e.target.value })} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="t-fim">Fim (opcional)</Label>
              <Input id="t-fim" type="date" value={f.vigenciaFim} onChange={(e) => setF({ ...f, vigenciaFim: e.target.value })} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="t-idx">Indexador</Label>
              <Input id="t-idx" placeholder="INCC, IPCA" value={f.indexador} onChange={(e) => setF({ ...f, indexador: e.target.value })} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="t-desc">Desconto máx. (%)</Label>
              <Input id="t-desc" inputMode="decimal" value={f.descontoMaximo} onChange={(e) => setF({ ...f, descontoMaximo: e.target.value })} />
            </div>
          </div>
          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <Label>Condição de pagamento (séries)</Label>
              <span className={soma === 100 ? "text-xs text-green-600" : "text-xs text-destructive"}>Soma: {soma.toLocaleString("pt-BR")}%</span>
            </div>
            <div className="grid grid-cols-[1.4fr_0.8fr_0.8fr_0.9fr_0.9fr_auto] gap-2 text-xs text-muted-foreground">
              <span>Série</span>
              <span>% do valor</span>
              <span>Parcelas</span>
              <span>1º venc. (meses)</span>
              <span>Intervalo (meses)</span>
              <span />
            </div>
            {f.series.map((s, i) => (
              <div key={i} className="grid grid-cols-[1.4fr_0.8fr_0.8fr_0.9fr_0.9fr_auto] gap-2">
                <select className={sel} value={s.tipo} onChange={(e) => setSerie(i, "tipo", e.target.value)} aria-label="Tipo da série">
                  {Object.entries(NOME_SERIE).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
                <Input inputMode="decimal" value={s.percentual} onChange={(e) => setSerie(i, "percentual", e.target.value)} aria-label="Percentual" />
                <Input inputMode="numeric" value={s.parcelas} onChange={(e) => setSerie(i, "parcelas", e.target.value)} aria-label="Parcelas" />
                <Input inputMode="numeric" value={s.inicioMeses} onChange={(e) => setSerie(i, "inicioMeses", e.target.value)} aria-label="Primeiro vencimento" />
                <Input inputMode="numeric" value={s.intervaloMeses} onChange={(e) => setSerie(i, "intervaloMeses", e.target.value)} aria-label="Intervalo" />
                <Button variant="ghost" size="icon" aria-label="Remover série" onClick={() => setF({ ...f, series: f.series.filter((_, j) => j !== i) })}>
                  <Trash2 />
                </Button>
              </div>
            ))}
            <Button
              variant="outline"
              size="sm"
              className="w-fit"
              onClick={() => setF({ ...f, series: [...f.series, { tipo: "CHAVES", percentual: "0", parcelas: "1", inicioMeses: "24", intervaloMeses: "1" }] })}
            >
              <Plus /> Série
            </Button>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={f.ativa} onCheckedChange={(v) => setF({ ...f, ativa: v })} /> Ativa
          </label>
        </div>
        <DialogFooter>
          <Button onClick={salvar} disabled={pendente}>
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
