import Link from "next/link";
import type { Perfil } from "@/generated/prisma/enums";
import { horaSP } from "@/lib/datas";
import { formatarData } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { BotaoConcluir } from "./BotaoConcluir";

export type TarefaAgenda = {
  id: string;
  titulo: string;
  tipo: string;
  dataHora: Date;
  prioridade: "BAIXA" | "MEDIA" | "ALTA";
  concluida: boolean;
  responsavel: { nome: string };
  lead: { id: string; pessoa: { nome: string } } | null;
};

const TIPO: Record<string, string> = { TAREFA: "Tarefa", VISITA: "Visita", LIGACAO: "Ligação", WHATSAPP: "WhatsApp", EMAIL: "E-mail" };

export function ItemTarefa({ t, perfil, base, mostrarData = false, mostrarResponsavel = false, agora }: { t: TarefaAgenda; perfil: Perfil; base: string; mostrarData?: boolean; mostrarResponsavel?: boolean; agora: number }) {
  const atrasada = !t.concluida && t.dataHora.getTime() < agora;
  return (
    <li className={cn("flex items-start gap-2 rounded-md border bg-card p-2 text-sm", t.tipo === "VISITA" && "border-l-4 border-l-teal-500")}>
      <BotaoConcluir perfil={perfil} id={t.id} concluida={t.concluida} titulo={t.titulo} />
      <div className="min-w-0 flex-1">
        <p className={cn("font-medium leading-tight", t.concluida && "text-muted-foreground line-through")}>{t.titulo}</p>
        <p className={cn("text-xs text-muted-foreground", atrasada && "text-destructive")}>
          {mostrarData && `${formatarData(t.dataHora)} `}
          {horaSP(t.dataHora)} · {TIPO[t.tipo] ?? t.tipo}
          {mostrarResponsavel && ` · ${t.responsavel.nome}`}
        </p>
        {t.lead && (
          <Link href={`${base}/leads/${t.lead.id}`} className="text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline">
            {t.lead.pessoa.nome}
          </Link>
        )}
      </div>
      {t.prioridade === "ALTA" && !t.concluida && <Badge variant="destructive">Alta</Badge>}
    </li>
  );
}
