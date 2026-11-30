"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { AlarmClock, MoreVertical } from "lucide-react";
import { toast } from "sonner";
import type { Perfil } from "@/generated/prisma/enums";
import { moverLeadAction } from "@/app/actions/workflow";
import { marcarPerdidoAction } from "@/app/actions/leads";
import { formatarTelefone } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";

type Card = {
  id: string;
  nome: string;
  telefone: string | null;
  corretor: string | null;
  empreendimento: string | null;
  score: number;
  dias: number;
  vencido: boolean;
};
type Coluna = { id: string; nome: string; cor: string; cancela: boolean; total: number; leads: Card[] };

function CardLead({ card, base, colunas, onMover, arrastando }: { card: Card; base: string; colunas: Coluna[]; onMover: (para: string) => void; arrastando?: boolean }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: card.id });
  return (
    <div
      ref={setNodeRef}
      className={cn("group rounded-md border bg-card p-2.5 text-sm shadow-xs", isDragging && !arrastando && "opacity-40", arrastando && "rotate-2 shadow-lg")}
      data-testid={`card-${card.nome}`}
    >
      <div className="flex items-start gap-1">
        <div className="min-w-0 flex-1 cursor-grab touch-none active:cursor-grabbing" {...listeners} {...attributes}>
          <Link href={`${base}/leads/${card.id}`} className="font-medium hover:underline" onPointerDown={(e) => e.stopPropagation()}>
            {card.nome}
          </Link>
          <p className="text-xs text-muted-foreground">{formatarTelefone(card.telefone)}</p>
          {card.empreendimento && <p className="truncate text-xs text-muted-foreground">{card.empreendimento}</p>}
          <div className="mt-1.5 flex items-center gap-2 text-[11px] text-muted-foreground">
            <span className="font-semibold">{card.score}%</span>
            <span>{card.dias}d</span>
            {card.corretor && <span className="truncate">· {card.corretor.split(" ")[0]}</span>}
            {card.vencido && (
              <span className="flex items-center gap-0.5 text-destructive" title="Prazo da situação vencido">
                <AlarmClock className="size-3" /> vencido
              </span>
            )}
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="size-7" aria-label={`Mover ${card.nome}`}>
              <MoreVertical className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="max-h-80 overflow-y-auto">
            <DropdownMenuLabel>Mover para</DropdownMenuLabel>
            {colunas.map((c) => (
              <DropdownMenuItem key={c.id} onSelect={() => onMover(c.id)}>
                <span className="size-2 rounded-full" style={{ background: c.cor }} /> {c.nome}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

function ColunaKanban({ coluna, children }: { coluna: Coluna; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: coluna.id });
  return (
    <section
      ref={setNodeRef}
      className={cn("flex w-64 shrink-0 flex-col rounded-lg border bg-muted/40", isOver && "ring-2 ring-primary")}
      aria-label={`Coluna ${coluna.nome}`}
      data-testid={`coluna-${coluna.nome}`}
    >
      <header className="flex items-center gap-2 border-b px-3 py-2" style={{ borderTop: `3px solid ${coluna.cor}`, borderRadius: "0.5rem 0.5rem 0 0" }}>
        <span className="flex-1 truncate text-sm font-medium">{coluna.nome}</span>
        <span className="rounded-full bg-background px-2 text-xs tabular-nums" data-testid="contador">
          {coluna.total}
        </span>
      </header>
      <div className="flex min-h-24 flex-1 flex-col gap-2 overflow-y-auto p-2" style={{ maxHeight: "calc(100vh - 16rem)" }}>
        {children}
      </div>
    </section>
  );
}

export function QuadroKanban({ perfil, base, colunas: inicial }: { perfil: Perfil; base: string; colunas: Coluna[] }) {
  const router = useRouter();
  const [colunas, setColunas] = useState(inicial);
  const [anteriorProps, setAnteriorProps] = useState(inicial);
  if (inicial !== anteriorProps) {
    // Dados novos do servidor (router.refresh): sincroniza sem remontar o quadro.
    setAnteriorProps(inicial);
    setColunas(inicial);
  }
  const [ativo, setAtivo] = useState<Card | null>(null);
  const [perda, setPerda] = useState<{ leadId: string; de: string; para: string } | null>(null);
  const [motivo, setMotivo] = useState("");
  const [, startTransition] = useTransition();
  const sensores = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor));

  const colunaDo = (leadId: string) => colunas.find((c) => c.leads.some((l) => l.id === leadId));

  function moverLocal(estado: Coluna[], leadId: string, de: string, para: string): Coluna[] {
    const card = estado.find((c) => c.id === de)?.leads.find((l) => l.id === leadId);
    if (!card) return estado;
    return estado.map((c) =>
      c.id === de
        ? { ...c, total: c.total - 1, leads: c.leads.filter((l) => l.id !== leadId) }
        : c.id === para
          ? { ...c, total: c.total + 1, leads: [card, ...c.leads] }
          : c,
    );
  }

  function mover(leadId: string, para: string) {
    const de = colunaDo(leadId)?.id;
    if (!de || de === para) return;
    const destino = colunas.find((c) => c.id === para);
    if (destino?.cancela) {
      setMotivo("");
      setPerda({ leadId, de, para });
      return;
    }
    const anterior = colunas;
    setColunas((e) => moverLocal(e, leadId, de, para));
    startTransition(async () => {
      const r = await moverLeadAction(perfil, leadId, para);
      if (!r.ok) {
        setColunas(anterior); // rollback visual
        toast.error(r.erro);
      } else {
        toast.success(`Movido para ${destino?.nome}.`);
        router.refresh();
      }
    });
  }

  function confirmarPerda() {
    if (!perda) return;
    const { leadId, de, para } = perda;
    const anterior = colunas;
    setColunas((e) => moverLocal(e, leadId, de, para));
    setPerda(null);
    startTransition(async () => {
      const r = await marcarPerdidoAction(perfil, leadId, motivo);
      if (!r.ok) {
        setColunas(anterior);
        toast.error(r.erro);
      } else {
        toast.success("Lead marcado como perdido.");
        router.refresh();
      }
    });
  }

  return (
    <>
      <DndContext
        sensors={sensores}
        onDragStart={(e: DragStartEvent) => setAtivo(colunaDo(String(e.active.id))?.leads.find((l) => l.id === e.active.id) ?? null)}
        onDragCancel={() => setAtivo(null)}
        onDragEnd={(e: DragEndEvent) => {
          setAtivo(null);
          if (e.over) mover(String(e.active.id), String(e.over.id));
        }}
      >
        <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-4">
          {colunas.map((c) => (
            <ColunaKanban key={c.id} coluna={c}>
              {c.leads.map((l) => (
                <CardLead key={l.id} card={l} base={base} colunas={colunas} onMover={(para) => mover(l.id, para)} />
              ))}
              {c.total > c.leads.length && <p className="text-center text-xs text-muted-foreground">+{c.total - c.leads.length} na lista</p>}
            </ColunaKanban>
          ))}
        </div>
        <DragOverlay>{ativo && <CardLead card={ativo} base={base} colunas={[]} onMover={() => {}} arrastando />}</DragOverlay>
      </DndContext>

      <Dialog open={!!perda} onOpenChange={(o) => !o && setPerda(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Por que o lead foi perdido?</DialogTitle>
          </DialogHeader>
          <Input autoFocus placeholder="Ex.: comprou com outra construtora" value={motivo} onChange={(e) => setMotivo(e.target.value)} />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setPerda(null)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={confirmarPerda} disabled={motivo.trim().length < 3}>
              Marcar como perdido
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
