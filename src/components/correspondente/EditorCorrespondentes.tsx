"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { salvarCorrespondenteAction } from "@/app/actions/correspondentes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

type Item = { id: string; razaoSocial: string; cnpj: string; bancos: string; ativo: boolean; empreendimentoIds: string[]; usuarios: number; preCadastros: number; repasses: number };

export function EditorCorrespondentes({ itens, empreendimentos }: { itens: Item[]; empreendimentos: { id: string; nome: string }[] }) {
  const router = useRouter();
  const [f, setF] = useState<Item | null>(null);
  const [pendente, startTransition] = useTransition();
  return (
    <Card>
      <CardContent className="grid gap-3">
        <div className="flex justify-end">
          <Button onClick={() => setF({ id: "", razaoSocial: "", cnpj: "", bancos: "Caixa", ativo: true, empreendimentoIds: [], usuarios: 0, preCadastros: 0, repasses: 0 })}>
            <Plus /> Novo correspondente
          </Button>
        </div>
        <ul className="divide-y">
          {itens.map((c) => (
            <li key={c.id} className="flex items-center gap-3 py-2 text-sm">
              <div className="flex-1">
                <p className="font-medium">
                  {c.razaoSocial} {!c.ativo && <Badge variant="outline">Inativo</Badge>}
                </p>
                <p className="text-xs text-muted-foreground">
                  {c.bancos || "sem bancos"} · {c.usuarios} usuário(s) · {c.preCadastros} pré-cadastro(s) · {c.repasses} repasse(s) · {c.empreendimentoIds.length} empreendimento(s)
                </p>
              </div>
              <Button variant="ghost" size="icon" aria-label={`Editar ${c.razaoSocial}`} onClick={() => setF(c)}>
                <Pencil />
              </Button>
            </li>
          ))}
        </ul>
      </CardContent>
      <Dialog open={!!f} onOpenChange={(o) => !o && setF(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{f?.id ? "Editar correspondente" : "Novo correspondente"}</DialogTitle>
          </DialogHeader>
          {f && (
            <div className="grid gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="co-razao">Razão social</Label>
                <Input id="co-razao" value={f.razaoSocial} onChange={(e) => setF({ ...f, razaoSocial: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="co-cnpj">CNPJ</Label>
                  <Input id="co-cnpj" value={f.cnpj} onChange={(e) => setF({ ...f, cnpj: e.target.value })} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="co-bancos">Bancos (vírgula)</Label>
                  <Input id="co-bancos" value={f.bancos} onChange={(e) => setF({ ...f, bancos: e.target.value })} />
                </div>
              </div>
              <div className="grid gap-1.5">
                <Label>Empreendimentos que atende</Label>
                {empreendimentos.map((e) => (
                  <label key={e.id} className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={f.empreendimentoIds.includes(e.id)}
                      onCheckedChange={(v) => setF({ ...f, empreendimentoIds: v ? [...f.empreendimentoIds, e.id] : f.empreendimentoIds.filter((x) => x !== e.id) })}
                    />
                    {e.nome}
                  </label>
                ))}
              </div>
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={f.ativo} onCheckedChange={(v) => setF({ ...f, ativo: v })} /> Ativo
              </label>
            </div>
          )}
          <DialogFooter>
            <Button
              disabled={pendente}
              onClick={() =>
                f &&
                startTransition(async () => {
                  const r = await salvarCorrespondenteAction(f.id || null, f);
                  if (!r.ok) return void toast.error(r.erro);
                  toast.success("Correspondente salvo.");
                  setF(null);
                  router.refresh();
                })
              }
            >
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
