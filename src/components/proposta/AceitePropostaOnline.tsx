"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Loader2, ThumbsUp } from "lucide-react";
import { toast } from "sonner";
import { aceitarPropostaOnlineAction } from "@/app/actions/proposta-publica";
import { formatarDataHora } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AceitePropostaOnline({
  reservaId,
  nomeSugerido,
  aceiteAnterior,
}: {
  reservaId: string;
  nomeSugerido: string;
  aceiteAnterior: { detalhes: string; criadoEm: string } | null;
}) {
  const [aceito, setAceito] = useState(aceiteAnterior);
  const [nome, setNome] = useState(nomeSugerido);
  const [obs, setObs] = useState("");
  const [pendente, startTransition] = useTransition();

  if (aceito) {
    return (
      <div className="no-print mt-6 flex items-start gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <div>
          <p className="font-semibold text-emerald-800 dark:text-emerald-300">
            Proposta aceita online em {formatarDataHora(aceito.criadoEm)}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">{aceito.detalhes}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="no-print mt-6 rounded-xl border border-primary/30 bg-primary/[0.04] p-5">
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <ThumbsUp className="size-4 text-primary" /> Aceite online da proposta
      </h3>
      <p className="mt-1 text-xs text-muted-foreground">
        De acordo com os valores e condições acima? Confirme seu aceite abaixo para avisar imediatamente seu corretor e a gerência.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="grid gap-1">
          <Label htmlFor="aceite-nome" className="text-xs">
            Seu nome completo
          </Label>
          <Input
            id="aceite-nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Nome completo"
          />
        </div>
        <div className="grid gap-1">
          <Label htmlFor="aceite-obs" className="text-xs">
            Observação (opcional)
          </Label>
          <Input
            id="aceite-obs"
            value={obs}
            onChange={(e) => setObs(e.target.value)}
            placeholder="Ex.: preferência de dia para assinar contrato"
          />
        </div>
      </div>
      <Button
        type="button"
        className="mt-3"
        disabled={pendente || nome.trim().length < 3}
        onClick={() =>
          startTransition(async () => {
            const r = await aceitarPropostaOnlineAction(reservaId, nome, obs);
            if (!r.ok) return void toast.error(r.erro);
            toast.success("Proposta aceita! Seu corretor já foi notificado.");
            setAceito({
              detalhes: obs.trim() ? `Aceita online por ${nome.trim()} · Obs.: ${obs.trim()}` : `Aceita online por ${nome.trim()}`,
              criadoEm: r.data.aceitoEm,
            });
          })
        }
      >
        {pendente ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
        Aceitar proposta online
      </Button>
    </div>
  );
}
