"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Perfil } from "@/generated/prisma/enums";
import { concluirTarefaAction } from "@/app/actions/leads";
import { Checkbox } from "@/components/ui/checkbox";

export function BotaoConcluir({ perfil, id, concluida, titulo }: { perfil: Perfil; id: string; concluida: boolean; titulo: string }) {
  const router = useRouter();
  const [pendente, startTransition] = useTransition();
  return (
    <Checkbox
      checked={concluida}
      disabled={pendente}
      aria-label={`Concluir ${titulo}`}
      onCheckedChange={(v) =>
        startTransition(async () => {
          const r = await concluirTarefaAction(perfil, id, !!v);
          if (!r.ok) return void toast.error(r.erro);
          toast.success(v ? "Tarefa concluída." : "Tarefa reaberta.");
          router.refresh();
        })
      }
    />
  );
}
