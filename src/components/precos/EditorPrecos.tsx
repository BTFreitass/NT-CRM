"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CopyPlus, Save, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { definirPrecosAction, precoEmLoteAction, reajusteAction } from "@/app/actions/precos";
import { formatarMoeda } from "@/lib/format";
import { NOME_SITUACAO_UNIDADE } from "@/modules/empreendimentos/empreendimentos.regras";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type U = { id: string; numero: string; tipologia: string; blocoId: string; bloco: string; situacao: keyof typeof NOME_SITUACAO_UNIDADE; valor: number | null };
const sel = "h-9 rounded-md border border-input bg-background px-2 text-sm shadow-xs";
const fmt = (v: number | null) => (v === null ? "" : v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

export function EditorPrecos({ tabelaId, nomeTabela, unidades }: { tabelaId: string; nomeTabela: string; unidades: U[] }) {
  const router = useRouter();
  const [valores, setValores] = useState<Record<string, string>>(Object.fromEntries(unidades.map((u) => [u.id, fmt(u.valor)])));
  const [lote, setLote] = useState({ valor: "", tipologia: "", blocoId: "", somenteSemPreco: false });
  const [reaj, setReaj] = useState({ nome: `${nomeTabela} (reajustada)`, vigenciaInicio: new Date().toISOString().slice(0, 10), percentual: "" });
  const [pendente, startTransition] = useTransition();
  const tipologias = useMemo(() => [...new Set(unidades.map((u) => u.tipologia))], [unidades]);
  const blocos = useMemo(() => [...new Map(unidades.map((u) => [u.blocoId, u.bloco])).entries()], [unidades]);
  const alteradas = unidades.filter((u) => valores[u.id] !== fmt(u.valor) && valores[u.id].trim() !== "");
  const semPreco = unidades.filter((u) => u.valor === null).length;

  function rodar<T>(fn: () => Promise<{ ok: true; data: T } | { ok: false; erro: string }>, msg: (d: T) => string, depois?: (d: T) => void) {
    startTransition(async () => {
      const r = await fn();
      if (!r.ok) return void toast.error(r.erro);
      toast.success(msg(r.data));
      depois?.(r.data);
      router.refresh();
    });
  }

  return (
    <div className="grid gap-4">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base">
            Preços por unidade <span className="text-sm font-normal text-muted-foreground">· {semPreco} sem preço</span>
          </CardTitle>
          <div className="flex flex-wrap gap-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Wand2 /> Preço em lote
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Aplicar preço em lote</DialogTitle>
                </DialogHeader>
                <div className="grid gap-3">
                  <div className="grid gap-1.5">
                    <Label htmlFor="l-valor">Valor (R$)</Label>
                    <Input id="l-valor" inputMode="decimal" placeholder="239.900,00" value={lote.valor} onChange={(e) => setLote({ ...lote, valor: e.target.value })} />
                  </div>
                  <select className={sel} value={lote.tipologia} onChange={(e) => setLote({ ...lote, tipologia: e.target.value })} aria-label="Tipologia">
                    <option value="">Todas as tipologias</option>
                    {tipologias.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                  <select className={sel} value={lote.blocoId} onChange={(e) => setLote({ ...lote, blocoId: e.target.value })} aria-label="Bloco">
                    <option value="">Todos os blocos/quadras</option>
                    {blocos.map(([id, nome]) => (
                      <option key={id} value={id}>
                        {nome}
                      </option>
                    ))}
                  </select>
                  <label className="flex items-center gap-2 text-sm">
                    <Checkbox checked={lote.somenteSemPreco} onCheckedChange={(v) => setLote({ ...lote, somenteSemPreco: !!v })} /> Só unidades ainda sem preço
                  </label>
                </div>
                <DialogFooter>
                  <Button
                    disabled={pendente || !lote.valor}
                    onClick={() =>
                      rodar(
                        () => precoEmLoteAction(tabelaId, { ...lote, tipologia: lote.tipologia || undefined, blocoId: lote.blocoId || undefined }),
                        (n) => `Preço aplicado a ${n} unidade(s).`,
                        () => window.location.reload(),
                      )
                    }
                  >
                    Aplicar
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <CopyPlus /> Nova versão com reajuste
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Nova versão com reajuste</DialogTitle>
                </DialogHeader>
                <p className="text-sm text-muted-foreground">Cria uma cópia da tabela com todos os preços reajustados. A tabela atual é encerrada na véspera da nova vigência.</p>
                <div className="grid gap-3">
                  <Input aria-label="Nome da nova tabela" value={reaj.nome} onChange={(e) => setReaj({ ...reaj, nome: e.target.value })} />
                  <div className="grid grid-cols-2 gap-2">
                    <div className="grid gap-1">
                      <Label className="text-xs">Início da vigência</Label>
                      <Input type="date" value={reaj.vigenciaInicio} onChange={(e) => setReaj({ ...reaj, vigenciaInicio: e.target.value })} />
                    </div>
                    <div className="grid gap-1">
                      <Label className="text-xs">Reajuste (%)</Label>
                      <Input inputMode="decimal" placeholder="1,5" value={reaj.percentual} onChange={(e) => setReaj({ ...reaj, percentual: e.target.value })} />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    disabled={pendente || !reaj.percentual}
                    onClick={() =>
                      rodar(
                        () => reajusteAction(tabelaId, { ...reaj, percentual: reaj.percentual.replace(",", ".") }),
                        () => "Nova versão criada.",
                        (id) => router.push(`/gestor/tabelas-preco/${id}`),
                      )
                    }
                  >
                    Criar versão
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Button
              size="sm"
              disabled={pendente || alteradas.length === 0}
              onClick={() => rodar(() => definirPrecosAction(tabelaId, alteradas.map((u) => ({ unidadeId: u.id, valor: valores[u.id] }))), (n) => `${n} preço(s) salvo(s).`)}
            >
              <Save /> Salvar {alteradas.length > 0 && `(${alteradas.length})`}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {blocos.map(([blocoId, nome]) => (
            <div key={blocoId} className="mb-4">
              <p className="mb-2 text-sm font-medium">{nome}</p>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-2">
                {unidades
                  .filter((u) => u.blocoId === blocoId)
                  .map((u) => (
                    <label key={u.id} className="grid gap-1 rounded-md border p-2 text-xs">
                      <span className="flex justify-between">
                        <strong className="text-sm">{u.numero}</strong>
                        <span className="text-muted-foreground">{NOME_SITUACAO_UNIDADE[u.situacao]}</span>
                      </span>
                      <span className="text-muted-foreground">{u.tipologia}</span>
                      <Input
                        inputMode="decimal"
                        className="h-8"
                        aria-label={`Preço da unidade ${u.numero}`}
                        placeholder="sem preço"
                        value={valores[u.id]}
                        onChange={(e) => setValores({ ...valores, [u.id]: e.target.value })}
                      />
                    </label>
                  ))}
              </div>
            </div>
          ))}
          <p className="text-xs text-muted-foreground">Total da tabela: {formatarMoeda(unidades.reduce((a, u) => a + (u.valor ?? 0), 0))}</p>
        </CardContent>
      </Card>
    </div>
  );
}
