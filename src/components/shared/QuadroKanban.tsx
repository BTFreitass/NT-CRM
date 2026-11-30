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
import { cancelarAction, moverAction } from "@/app/actions/workflow";
import type { EntidadeWorkflow } from "@/modules/workflow/workflow.service";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";

export type CardKanban = {
  id: string;
  titulo: string;
  linhas: string[];
  indicador?: string;
  dias: number;
  responsavel?: string | null;
  vencido?: boolean;
};
export type ColunaKanban = { id: string; nome: string; cor: string; cancela: boolean; total: number; itens: CardKanban[] };

const PERGUNTA_CANCELA: Record<EntidadeWorkflow, string> = {
  Lead: "Por que o lead foi perdido?",
  PreCadastro: "Parecer da reprovação",
  Reserva: "Motivo do cancelamento da reserva",
  Repasse: "Motivo do cancelamento do repasse",
  Comissao: "Motivo do cancelamento da comissão",
};

function Cartao({ card, href, colunas, onMover, arrastando }: { card: CardKanban; href: string; colunas: ColunaKanban[]; onMover: (para: string) => void; arrastando?: boolean }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: card.id });
  return (
    <div
      ref={setNodeRef}
      className={cn("rounded-md border bg-card p-2.5 text-sm shadow-xs", isDragging && !arrastando && "opacity-40", arrastando && "rotate-2 shadow-lg")}
      data-testid={`card-${card.titulo}`}
    >
      <div className="flex items-start gap-1">
        <div className="min-w-0 flex-1 cursor-grab touch-none active:cursor-grabbing" {...listeners} {...attributes}>
          <Link href={href} className="font-medium hover:underline" onPointerDown={(e) => e.stopPropagation()}>
            {card.titulo}
          </Link>
          {card.linhas.filter(Boolean).map((l, i) => (
            <p key={i} className="truncate text-xs text-muted-foreground">
              {l}
            </p>
          ))}
          <div className="mt-1.5 flex items-center gap-2 text-[11px] text-muted-foreground">
            {card.indicador && <span className="font-semibold">{card.indicador}</span>}
            <span>{card.dias}d</span>
            {card.responsavel && <span className="truncate">· {card.responsavel.split(" ")[0]}</span>}
            {card.vencido && (
              <span className="flex items-center gap-0.5 text-destructive" title="Prazo vencido">
                <AlarmClock className="size-3" /> vencido
              </span>
            )}
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="size-7" aria-label={`Mover ${card.titulo}`}>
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

function Coluna({ coluna, children }: { coluna: ColunaKanban; children: React.ReactNode }) {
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

/** Kanban genérico gerado pelas situações do workflow (leads, pré-cadastros, reservas). */
export function QuadroKanban({ perfil, base, rota, entidade, colunas: inicial }: { perfil: Perfil; base: string; rota: string; entidade: EntidadeWorkflow; colunas: ColunaKanban[] }) {
  const router = useRouter();
  const [colunas, setColunas] = useState(inicial);
  const [anteriorProps, setAnteriorProps] = useState(inicial);
  if (inicial !== anteriorProps) {
    // Dados novos do servidor (router.refresh): sincroniza sem remontar o quadro.
    setAnteriorProps(inicial);
    setColunas(inicial);
  }
  const [ativo, setAtivo] = useState<CardKanban | null>(null);
  const [cancela, setCancela] = useState<{ id: string; de: string; para: string } | null>(null);
  const [motivo, setMotivo] = useState("");
  const [, startTransition] = useTransition();
  const sensores = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor));

  const colunaDo = (id: string) => colunas.find((c) => c.itens.some((l) => l.id === id));

  function moverLocal(estado: ColunaKanban[], id: string, de: string, para: string): ColunaKanban[] {
    const card = estado.find((c) => c.id === de)?.itens.find((l) => l.id === id);
    if (!card) return estado;
    return estado.map((c) =>
      c.id === de ? { ...c, total: c.total - 1, itens: c.itens.filter((l) => l.id !== id) } : c.id === para ? { ...c, total: c.total + 1, itens: [card, ...c.itens] } : c,
    );
  }

  function executar(id: string, de: string, para: string, chamada: () => Promise<{ ok: true } | { ok: false; erro: string }>, sucesso: string) {
    const anterior = colunas;
    setColunas((e) => moverLocal(e, id, de, para));
    startTransition(async () => {
      const r = await chamada();
      if (!r.ok) {
        setColunas(anterior); // rollback visual
        toast.error(r.erro);
      } else {
        toast.success(sucesso);
        router.refresh();
      }
    });
  }

  function mover(id: string, para: string) {
    const de = colunaDo(id)?.id;
    if (!de || de === para) return;
    const destino = colunas.find((c) => c.id === para);
    if (destino?.cancela) {
      setMotivo("");
      setCancela({ id, de, para });
      return;
    }
    executar(id, de, para, () => moverAction(perfil, entidade, id, para), `Movido para ${destino?.nome}.`);
  }

  return (
    <>
      <DndContext
        sensors={sensores}
        onDragStart={(e: DragStartEvent) => setAtivo(colunaDo(String(e.active.id))?.itens.find((l) => l.id === e.active.id) ?? null)}
        onDragCancel={() => setAtivo(null)}
        onDragEnd={(e: DragEndEvent) => {
          setAtivo(null);
          if (e.over) mover(String(e.active.id), String(e.over.id));
        }}
      >
        <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-4">
          {colunas.map((c) => (
            <Coluna key={c.id} coluna={c}>
              {c.itens.map((l) => (
                <Cartao key={l.id} card={l} href={`${base}/${rota}/${l.id}`} colunas={colunas} onMover={(para) => mover(l.id, para)} />
              ))}
              {c.total > c.itens.length && <p className="text-center text-xs text-muted-foreground">+{c.total - c.itens.length} na lista</p>}
            </Coluna>
          ))}
        </div>
        <DragOverlay>{ativo && <Cartao card={ativo} href="#" colunas={[]} onMover={() => {}} arrastando />}</DragOverlay>
      </DndContext>

      <Dialog open={!!cancela} onOpenChange={(o) => !o && setCancela(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{PERGUNTA_CANCELA[entidade]}</DialogTitle>
          </DialogHeader>
          <Input autoFocus value={motivo} onChange={(e) => setMotivo(e.target.value)} aria-label="Motivo" />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setCancela(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              disabled={motivo.trim().length < 3}
              onClick={() => {
                if (!cancela) return;
                const { id, de, para } = cancela;
                setCancela(null);
                executar(id, de, para, () => cancelarAction(perfil, entidade, id, para, motivo), "Registrado.");
              }}
            >
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
