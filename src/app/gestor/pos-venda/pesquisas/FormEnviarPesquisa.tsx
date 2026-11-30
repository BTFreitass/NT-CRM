"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Send } from "lucide-react";
import type { TipoPesquisa } from "@/generated/prisma/enums";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { enviarPesquisaAction } from "./actions";

export function FormEnviarPesquisa({
  reservas,
}: {
  reservas: { id: string; label: string }[];
}) {
  const [pendente, startTransition] = useTransition();
  const [reservaId, setReservaId] = useState(reservas[0]?.id ?? "");
  const [etapa, setEtapa] = useState<TipoPesquisa>("COMPRA");

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!reservaId) return;
    startTransition(async () => {
      const r = await enviarPesquisaAction(reservaId, etapa);
      if (!r.ok) {
        toast.error(r.erro);
        return;
      }
      toast.success("Pesquisa enviada ao Portal do Cliente!");
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Enviar pesquisa NPS</CardTitle>
        <CardDescription>A pesquisa fica disponível imediatamente no Portal do Cliente.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={enviar} className="flex flex-wrap items-end gap-3">
          <div className="grid flex-1 min-w-52 gap-1">
            <Label className="text-xs">Cliente / unidade vendida</Label>
            <select
              value={reservaId}
              onChange={(e) => setReservaId(e.target.value)}
              className="flex h-9 rounded-md border bg-background px-3 text-sm"
            >
              {reservas.length === 0 && <option value="">Nenhuma venda finalizada</option>}
              {reservas.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <div className="grid w-44 gap-1">
            <Label className="text-xs">Etapa</Label>
            <select
              value={etapa}
              onChange={(e) => setEtapa(e.target.value as TipoPesquisa)}
              className="flex h-9 rounded-md border bg-background px-3 text-sm"
            >
              <option value="COMPRA">Jornada de compra</option>
              <option value="ENTREGA">Entrega de chaves</option>
              <option value="ASSISTENCIA">Assistência técnica</option>
            </select>
          </div>
          <Button type="submit" disabled={pendente || !reservaId}>
            <Send className="size-4" /> Enviar
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
