"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Perfil } from "@/generated/prisma/enums";
import { statusContratoAction } from "@/app/actions/contratos";
import { Button } from "@/components/ui/button";

export function StatusContrato({ perfil, id, status }: { perfil: Perfil; id: string; status: "RASCUNHO" | "ENVIADO" | "ASSINADO" | "CANCELADO" }) {
  const router = useRouter();
  const [pendente, startTransition] = useTransition();
  const mudar = (s: "ENVIADO" | "ASSINADO" | "CANCELADO", msg: string) =>
    startTransition(async () => {
      const r = await statusContratoAction(perfil, id, s);
      if (!r.ok) return void toast.error(r.erro);
      toast.success(msg);
      router.refresh();
    });
  if (status === "ASSINADO" || status === "CANCELADO") return null;
  return (
    <>
      {status === "RASCUNHO" && (
        <Button size="sm" variant="outline" disabled={pendente} onClick={() => mudar("ENVIADO", "Marcado como enviado ao cliente.")}>
          Marcar enviado
        </Button>
      )}
      {perfil === "GESTOR" && (
        <Button size="sm" disabled={pendente} onClick={() => mudar("ASSINADO", "Contrato assinado. A reserva foi atualizada.")}>
          Marcar assinado
        </Button>
      )}
      <Button size="sm" variant="ghost" disabled={pendente} onClick={() => confirm("Cancelar este contrato?") && mudar("CANCELADO", "Contrato cancelado.")}>
        Cancelar
      </Button>
    </>
  );
}
