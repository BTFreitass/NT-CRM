"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, CalendarClock, FileSignature, Pencil } from "lucide-react";
import { toast } from "sonner";
import type { Perfil } from "@/generated/prisma/enums";
import { aprovarReservaAction, atualizarCondicaoAction, contratoAssinadoAction, prorrogarAction } from "@/app/actions/reservas";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { EditorCondicao, paraSeries, type SerieForm } from "./EditorCondicao";

export function AcoesReserva({
  perfil,
  id,
  ativa,
  aprovada,
  contratoAssinado,
  podeAprovar,
  valorTabela,
  descontoMaximo,
  valorTotal,
  series: seriesIniciais,
}: {
  perfil: Perfil;
  id: string;
  ativa: boolean;
  aprovada: boolean;
  contratoAssinado: boolean;
  podeAprovar: boolean;
  valorTabela: number;
  descontoMaximo: number;
  valorTotal: number;
  series: SerieForm[];
}) {
  const router = useRouter();
  const [pendente, startTransition] = useTransition();
  const [valor, setValor] = useState(valorTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2 }));
  const [series, setSeries] = useState(seriesIniciais);
  const [aberto, setAberto] = useState(false);
  const rodar = (fn: () => Promise<{ ok: true } | { ok: false; erro: string }>, msg: string) =>
    startTransition(async () => {
      const r = await fn();
      if (!r.ok) return void toast.error(r.erro);
      toast.success(msg);
      setAberto(false);
      router.refresh();
    });

  if (!ativa) return null;
  return (
    <div className="no-print flex flex-wrap gap-2 border-t pt-3">
      {podeAprovar && !aprovada && (
        <Button size="sm" disabled={pendente} onClick={() => rodar(() => aprovarReservaAction(perfil, id), "Reserva aprovada.")}>
          <BadgeCheck /> Aprovar reserva
        </Button>
      )}
      {podeAprovar && (
        <Button size="sm" variant="outline" disabled={pendente} onClick={() => rodar(() => contratoAssinadoAction(perfil, id, !contratoAssinado), contratoAssinado ? "Assinatura desmarcada." : "Contrato marcado como assinado.")}>
          <FileSignature /> {contratoAssinado ? "Desmarcar contrato assinado" : "Marcar contrato assinado"}
        </Button>
      )}
      {podeAprovar && !aprovada && (
        <Button size="sm" variant="outline" disabled={pendente} onClick={() => rodar(() => prorrogarAction(perfil, id, 24), "Validade prorrogada em 24 horas.")}>
          <CalendarClock /> Prorrogar 24h
        </Button>
      )}
      <Dialog open={aberto} onOpenChange={setAberto}>
        <DialogTrigger asChild>
          <Button size="sm" variant="outline">
            <Pencil /> Alterar condição
          </Button>
        </DialogTrigger>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Alterar valor e condição de pagamento</DialogTitle>
          </DialogHeader>
          {aprovada && !podeAprovar && <p className="text-sm text-destructive">A reserva já foi aprovada. Ao salvar, a aprovação é revogada e o gestor precisa aprovar de novo.</p>}
          <EditorCondicao valorTabela={valorTabela} descontoMaximo={descontoMaximo} valor={valor} setValor={setValor} series={series} setSeries={setSeries} />
          <DialogFooter>
            <Button disabled={pendente} onClick={() => rodar(() => atualizarCondicaoAction(perfil, id, { valorTotal: valor, series: paraSeries(series) }), "Condição atualizada.")}>
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
