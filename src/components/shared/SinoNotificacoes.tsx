"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Bell } from "lucide-react";
import type { Perfil } from "@/generated/prisma/enums";
import { marcarNotificacoesLidasAction } from "@/app/actions/shell";
import { formatarDataHora } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

type Item = { id: string; titulo: string; texto: string; link: string | null; lida: boolean; criadoEm: string };

export function SinoNotificacoes({ perfil, naoLidas, itens }: { perfil: Perfil; naoLidas: number; itens: Item[] }) {
  const [pendente, startTransition] = useTransition();
  const [soNaoLidas, setSoNaoLidas] = useState(false);
  const visiveis = soNaoLidas ? itens.filter((i) => !i.lida) : itens;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`Notificações (${naoLidas} não lidas)`}>
          <Bell />
          {naoLidas > 0 && (
            <span className="absolute right-1 top-1 flex min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold leading-4 text-white">
              {naoLidas > 9 ? "9+" : naoLidas}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b px-3 py-2">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold">Notificações</p>
            <button
              type="button"
              onClick={() => setSoNaoLidas((v) => !v)}
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-medium transition-colors",
                soNaoLidas ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground",
              )}
            >
              {soNaoLidas ? "Só não lidas" : "Todas"}
            </button>
          </div>
          {naoLidas > 0 && (
            <Button
              variant="link"
              size="sm"
              className="h-auto p-0 text-xs"
              disabled={pendente}
              onClick={() => startTransition(async () => void (await marcarNotificacoesLidasAction(perfil)))}
            >
              Marcar lidas
            </Button>
          )}
        </div>
        <div className="max-h-96 overflow-y-auto">
          {visiveis.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">
              {soNaoLidas ? "Nenhuma notificação não lida." : "Nenhuma notificação."}
            </p>
          )}
          {visiveis.map((n) => {
            const conteudo = (
              <div className={cn("border-b px-3 py-2 last:border-0", !n.lida && "bg-primary/5")}>
                <p className="text-sm font-medium">{n.titulo}</p>
                <p className="text-xs text-muted-foreground">{n.texto}</p>
                <p className="mt-1 text-[10px] text-muted-foreground">{formatarDataHora(n.criadoEm)}</p>
              </div>
            );
            return n.link ? (
              <Link key={n.id} href={n.link} className="block hover:bg-accent">
                {conteudo}
              </Link>
            ) : (
              <div key={n.id}>{conteudo}</div>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
