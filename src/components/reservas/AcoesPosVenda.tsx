"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftRight, Undo2 } from "lucide-react";
import { toast } from "sonner";
import type { Perfil } from "@/generated/prisma/enums";
import { cessaoAction, distratoAction } from "@/app/actions/reservas";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

/** Ações do gestor sobre a venda: distrato (desfazer) e cessão de direitos (trocar titular). */
export function AcoesPosVenda({ perfil, id, vendida, podeCeder }: { perfil: Perfil; id: string; vendida: boolean; podeCeder: boolean }) {
  const router = useRouter();
  const [dialogo, setDialogo] = useState<"distrato" | "cessao" | null>(null);
  const [dist, setDist] = useState({ motivo: "", valorDevolvido: "", multa: "", bloquearUnidade: false, motivoBloqueio: "" });
  const [ces, setCes] = useState({ nome: "", cpf: "", telefone: "", email: "", taxa: "", motivo: "" });
  const [pendente, startTransition] = useTransition();
  const rodar = (fn: () => Promise<{ ok: true } | { ok: false; erro: string }>, msg: string) =>
    startTransition(async () => {
      const r = await fn();
      if (!r.ok) return void toast.error(r.erro);
      toast.success(msg);
      setDialogo(null);
      router.refresh();
    });
  if (perfil !== "GESTOR" || (!vendida && !podeCeder)) return null;
  return (
    <div className="no-print flex flex-wrap gap-2">
      {podeCeder && (
        <Button size="sm" variant="outline" onClick={() => setDialogo("cessao")}>
          <ArrowLeftRight /> Cessão de direitos
        </Button>
      )}
      {vendida && (
        <Button size="sm" variant="outline" className="text-destructive" onClick={() => setDialogo("distrato")}>
          <Undo2 /> Distrato
        </Button>
      )}

      <Dialog open={dialogo === "distrato"} onOpenChange={(o) => !o && setDialogo(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Distrato da venda</DialogTitle>
            <DialogDescription>Desfaz a venda: a unidade volta a ficar disponível (ou bloqueada), o repasse em andamento é cancelado, as comissões não pagas são canceladas e as pagas geram estorno.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="d-motivo">Motivo</Label>
              <Textarea id="d-motivo" rows={2} value={dist.motivo} onChange={(e) => setDist({ ...dist, motivo: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="d-dev">Valor devolvido (R$)</Label>
                <Input id="d-dev" inputMode="decimal" value={dist.valorDevolvido} onChange={(e) => setDist({ ...dist, valorDevolvido: e.target.value })} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="d-multa">Multa retida (R$)</Label>
                <Input id="d-multa" inputMode="decimal" value={dist.multa} onChange={(e) => setDist({ ...dist, multa: e.target.value })} />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={dist.bloquearUnidade} onCheckedChange={(v) => setDist({ ...dist, bloquearUnidade: !!v })} /> Bloquear a unidade em vez de liberar
            </label>
            {dist.bloquearUnidade && <Input placeholder="Motivo do bloqueio" value={dist.motivoBloqueio} onChange={(e) => setDist({ ...dist, motivoBloqueio: e.target.value })} aria-label="Motivo do bloqueio" />}
          </div>
          <DialogFooter>
            <Button variant="destructive" disabled={pendente || dist.motivo.trim().length < 5} onClick={() => rodar(() => distratoAction(perfil, id, dist), "Distrato registrado.")}>
              Confirmar distrato
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={dialogo === "cessao"} onOpenChange={(o) => !o && setDialogo(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Cessão de direitos</DialogTitle>
            <DialogDescription>Transfere a reserva/venda para um novo titular. Gere um novo contrato depois da cessão.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                ["nome", "Nome do novo titular"],
                ["cpf", "CPF"],
                ["telefone", "Telefone"],
                ["email", "E-mail (opcional)"],
                ["taxa", "Taxa de cessão (R$)"],
              ] as const
            ).map(([k, r]) => (
              <div key={k} className="grid gap-1.5">
                <Label htmlFor={`c-${k}`}>{r}</Label>
                <Input id={`c-${k}`} value={ces[k]} onChange={(e) => setCes({ ...ces, [k]: e.target.value })} />
              </div>
            ))}
            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor="c-motivo">Motivo (opcional)</Label>
              <Textarea id="c-motivo" rows={2} value={ces.motivo} onChange={(e) => setCes({ ...ces, motivo: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button disabled={pendente} onClick={() => rodar(() => cessaoAction(perfil, id, ces), "Cessão registrada.")}>
              Confirmar cessão
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
