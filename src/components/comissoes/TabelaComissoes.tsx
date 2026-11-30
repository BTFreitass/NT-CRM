"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Banknote } from "lucide-react";
import { toast } from "sonner";
import { pagarEmLoteAction } from "@/app/actions/comissoes";
import { formatarMoeda } from "@/lib/format";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Item = {
  id: string;
  cliente: string;
  unidade: string;
  beneficiario: string;
  tipo: "IMOBILIARIA" | "CORRETOR";
  percentual: number;
  valor: number;
  notaFiscal: string | null;
  situacao: { nome: string; cor: string; finaliza: boolean; cancela: boolean };
  lote: string | null;
};

export function TabelaComissoes({ itens, base, podePagar }: { itens: Item[]; base: string; podePagar: boolean }) {
  const router = useRouter();
  const [sel, setSel] = useState<string[]>([]);
  const [aberto, setAberto] = useState(false);
  const [descricao, setDescricao] = useState("");
  const [data, setData] = useState(new Date().toISOString().slice(0, 10));
  const [pendente, startTransition] = useTransition();
  const pagaveis = itens.filter((i) => !i.situacao.finaliza && !i.situacao.cancela);
  const total = itens.filter((i) => sel.includes(i.id)).reduce((a, i) => a + i.valor, 0);

  return (
    <Card className="py-0">
      <CardContent className="overflow-x-auto px-0">
        {podePagar && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2 text-sm">
            <span className="text-muted-foreground">{sel.length ? `${sel.length} selecionada(s) · ${formatarMoeda(total)}` : "Selecione comissões em aberto para pagar em lote."}</span>
            <Button size="sm" disabled={!sel.length} onClick={() => setAberto(true)}>
              <Banknote /> Pagar selecionadas
            </Button>
          </div>
        )}
        <Table>
          <TableHeader>
            <TableRow>
              {podePagar && (
                <TableHead className="w-8">
                  <Checkbox
                    aria-label="Selecionar todas em aberto"
                    checked={pagaveis.length > 0 && sel.length === pagaveis.length}
                    onCheckedChange={(v) => setSel(v ? pagaveis.map((i) => i.id) : [])}
                  />
                </TableHead>
              )}
              <TableHead>Beneficiário</TableHead>
              <TableHead>Venda</TableHead>
              <TableHead className="text-right">%</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              <TableHead>Nota fiscal</TableHead>
              <TableHead>Situação</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {itens.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                  Nenhuma comissão.
                </TableCell>
              </TableRow>
            )}
            {itens.map((c) => {
              const pagavel = !c.situacao.finaliza && !c.situacao.cancela;
              return (
                <TableRow key={c.id}>
                  {podePagar && (
                    <TableCell>
                      {pagavel && <Checkbox aria-label={`Selecionar ${c.beneficiario} ${c.unidade}`} checked={sel.includes(c.id)} onCheckedChange={(v) => setSel(v ? [...sel, c.id] : sel.filter((x) => x !== c.id))} />}
                    </TableCell>
                  )}
                  <TableCell>
                    <Link href={`${base}/comissoes/${c.id}`} className="font-medium hover:underline">
                      {c.beneficiario}
                    </Link>
                    <p className="text-xs text-muted-foreground">{c.tipo === "IMOBILIARIA" ? "Imobiliária" : "Corretor"}</p>
                  </TableCell>
                  <TableCell>
                    {c.cliente}
                    <p className="text-xs text-muted-foreground">{c.unidade}</p>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{c.percentual.toLocaleString("pt-BR")}%</TableCell>
                  <TableCell className="text-right tabular-nums">{formatarMoeda(c.valor)}</TableCell>
                  <TableCell className="text-muted-foreground">{c.notaFiscal ?? "—"}</TableCell>
                  <TableCell>
                    <StatusBadge nome={c.situacao.nome} cor={c.situacao.cor} />
                    {c.lote && <p className="text-xs text-muted-foreground">{c.lote}</p>}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
      <Dialog open={aberto} onOpenChange={setAberto}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Pagar {sel.length} comissão(ões)</DialogTitle>
          </DialogHeader>
          <p className="text-sm">
            Total: <strong>{formatarMoeda(total)}</strong>
          </p>
          <div className="grid gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="lote-desc">Descrição do lote</Label>
              <Input id="lote-desc" placeholder="Comissões dezembro/2026" value={descricao} onChange={(e) => setDescricao(e.target.value)} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="lote-data">Data do pagamento</Label>
              <Input id="lote-data" type="date" value={data} onChange={(e) => setData(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button
              disabled={pendente}
              onClick={() =>
                startTransition(async () => {
                  const r = await pagarEmLoteAction(sel, descricao, data);
                  if (!r.ok) return void toast.error(r.erro);
                  toast.success(`${r.data.quantidade} comissão(ões) pagas · ${formatarMoeda(r.data.total)}.`);
                  setSel([]);
                  setAberto(false);
                  router.refresh();
                })
              }
            >
              Confirmar pagamento
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
