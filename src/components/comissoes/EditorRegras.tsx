"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { salvarRegraAction } from "@/app/actions/comissoes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

type Regra = { id: string; nome: string; empreendimentoId: string; imobiliariaId: string; corretorId: string; percentualImobiliaria: string; percentualCorretor: string; ativa: boolean; escopo: string; usos: number };
type Op = { id: string; nome: string };
const sel = "h-9 w-full rounded-md border border-input bg-background px-2 text-sm shadow-xs";

export function EditorRegras({ regras, empreendimentos, imobiliarias, corretores }: { regras: Regra[]; empreendimentos: Op[]; imobiliarias: Op[]; corretores: Op[] }) {
  const router = useRouter();
  const [f, setF] = useState<Regra | null>(null);
  const [pendente, startTransition] = useTransition();
  const select = (k: "empreendimentoId" | "imobiliariaId" | "corretorId", rotulo: string, ops: Op[]) =>
    f && (
      <div className="grid gap-1.5">
        <Label htmlFor={`rg-${k}`}>{rotulo}</Label>
        <select id={`rg-${k}`} className={sel} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}>
          <option value="">Todos</option>
          {ops.map((o) => (
            <option key={o.id} value={o.id}>
              {o.nome}
            </option>
          ))}
        </select>
      </div>
    );
  return (
    <Card>
      <CardContent className="grid gap-3">
        <div className="flex justify-end">
          <Button onClick={() => setF({ id: "", nome: "", empreendimentoId: "", imobiliariaId: "", corretorId: "", percentualImobiliaria: "4", percentualCorretor: "1,5", ativa: true, escopo: "", usos: 0 })}>
            <Plus /> Nova regra
          </Button>
        </div>
        <ul className="divide-y">
          {regras.map((r) => (
            <li key={r.id} className="flex items-center gap-3 py-2 text-sm">
              <div className="flex-1">
                <p className="font-medium">
                  {r.nome} {!r.ativa && <Badge variant="outline">Inativa</Badge>}
                </p>
                <p className="text-xs text-muted-foreground">
                  {r.escopo} · imobiliária {r.percentualImobiliaria}% · corretor {r.percentualCorretor}% · usada em {r.usos} comissão(ões)
                </p>
              </div>
              <Button variant="ghost" size="icon" aria-label={`Editar ${r.nome}`} onClick={() => setF(r)}>
                <Pencil />
              </Button>
            </li>
          ))}
        </ul>
      </CardContent>
      <Dialog open={!!f} onOpenChange={(o) => !o && setF(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{f?.id ? "Editar regra" : "Nova regra de comissão"}</DialogTitle>
          </DialogHeader>
          {f && (
            <div className="grid gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="rg-nome">Nome</Label>
                <Input id="rg-nome" value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} placeholder="Ex.: Vila Nova — NT Imóveis" />
              </div>
              {select("empreendimentoId", "Empreendimento", empreendimentos)}
              {select("imobiliariaId", "Imobiliária", imobiliarias)}
              {select("corretorId", "Corretor", corretores)}
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="rg-imob">% imobiliária</Label>
                  <Input id="rg-imob" inputMode="decimal" value={f.percentualImobiliaria} onChange={(e) => setF({ ...f, percentualImobiliaria: e.target.value })} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="rg-cor">% corretor</Label>
                  <Input id="rg-cor" inputMode="decimal" value={f.percentualCorretor} onChange={(e) => setF({ ...f, percentualCorretor: e.target.value })} />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={f.ativa} onCheckedChange={(v) => setF({ ...f, ativa: v })} /> Ativa
              </label>
              <p className="text-xs text-muted-foreground">A regra só vale para vendas concluídas depois de salva; comissões já geradas não mudam.</p>
            </div>
          )}
          <DialogFooter>
            <Button
              disabled={pendente}
              onClick={() =>
                f &&
                startTransition(async () => {
                  const r = await salvarRegraAction(f.id || null, f);
                  if (!r.ok) return void toast.error(r.erro);
                  toast.success("Regra salva.");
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
