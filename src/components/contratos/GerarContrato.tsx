"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FilePlus2 } from "lucide-react";
import { toast } from "sonner";
import type { Perfil } from "@/generated/prisma/enums";
import { gerarContratoAction } from "@/app/actions/contratos";
import { Button } from "@/components/ui/button";

export function GerarContrato({ perfil, reservaId, base, modelos }: { perfil: Perfil; reservaId: string; base: string; modelos: { id: string; nome: string }[] }) {
  const router = useRouter();
  const [modelo, setModelo] = useState(modelos[0]?.id ?? "");
  const [pendente, startTransition] = useTransition();
  if (!modelos.length) return <p className="text-sm text-muted-foreground">Nenhum modelo de contrato ativo. O gestor cadastra em Venda → Modelos de contrato.</p>;
  return (
    <div className="flex flex-wrap items-end gap-2">
      <label className="grid gap-1 text-xs text-muted-foreground">
        Modelo
        <select className="h-9 min-w-64 rounded-md border border-input bg-background px-2 text-sm text-foreground shadow-xs" value={modelo} onChange={(e) => setModelo(e.target.value)}>
          {modelos.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nome}
            </option>
          ))}
        </select>
      </label>
      <Button
        disabled={pendente || !modelo}
        onClick={() =>
          startTransition(async () => {
            const r = await gerarContratoAction(perfil, reservaId, modelo);
            if (!r.ok) return void toast.error(r.erro);
            toast.success("Contrato gerado.");
            router.push(`${base}/contratos/${r.data}`);
          })
        }
      >
        <FilePlus2 /> Gerar contrato
      </Button>
    </div>
  );
}
