"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Perfil } from "@/generated/prisma/enums";
import { cancelarAction, moverAction } from "@/app/actions/workflow";
import type { EntidadeWorkflow } from "@/modules/workflow/workflow.service";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

/** Select de situação para fichas (pré-cadastro, reserva), pedindo motivo quando a situação cancela. */
export function SeletorSituacao({
  perfil,
  entidade,
  id,
  atual,
  situacoes,
  bloqueado,
}: {
  perfil: Perfil;
  entidade: EntidadeWorkflow;
  id: string;
  atual: string;
  situacoes: { id: string; nome: string; cancela: boolean }[];
  bloqueado?: boolean;
}) {
  const router = useRouter();
  const [pendente, startTransition] = useTransition();
  const [cancela, setCancela] = useState<string | null>(null);
  const [motivo, setMotivo] = useState("");

  function rodar(fn: () => Promise<{ ok: true } | { ok: false; erro: string }>, msg: string) {
    startTransition(async () => {
      const r = await fn();
      if (!r.ok) return void toast.error(r.erro);
      toast.success(msg);
      setCancela(null);
      router.refresh();
    });
  }

  return (
    <>
      <select
        aria-label="Situação"
        className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm shadow-xs"
        value={atual}
        disabled={pendente || bloqueado}
        onChange={(e) => {
          const s = situacoes.find((x) => x.id === e.target.value);
          if (!s) return;
          if (s.cancela) {
            setMotivo("");
            setCancela(s.id);
          } else rodar(() => moverAction(perfil, entidade, id, s.id), `Movido para ${s.nome}.`);
        }}
      >
        {situacoes.map((s) => (
          <option key={s.id} value={s.id}>
            {s.nome}
          </option>
        ))}
      </select>
      <Dialog open={!!cancela} onOpenChange={(o) => !o && setCancela(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{entidade === "Reserva" ? "Motivo do cancelamento" : entidade === "PreCadastro" ? "Parecer da reprovação" : "Motivo da perda"}</DialogTitle>
          </DialogHeader>
          <Input autoFocus value={motivo} onChange={(e) => setMotivo(e.target.value)} aria-label="Motivo" />
          <DialogFooter>
            <Button variant="destructive" disabled={pendente || motivo.trim().length < 3} onClick={() => cancela && rodar(() => cancelarAction(perfil, entidade, id, cancela, motivo), "Registrado.")}>
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
