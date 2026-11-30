"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Lock, LockOpen } from "lucide-react";
import { toast } from "sonner";
import type { Perfil, SituacaoUnidade } from "@/generated/prisma/enums";
import { formatarMoeda } from "@/lib/format";
import { bloquearUnidadeAction, desbloquearUnidadeAction } from "@/app/actions/empreendimentos";
import { NOME_SITUACAO_UNIDADE, SITUACOES_UNIDADE } from "@/modules/empreendimentos/empreendimentos.regras";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export type UnidadeEspelho = {
  id: string;
  numero: string;
  tipologia: string;
  andar: number | null;
  areaPrivativa: number;
  areaTotal: number;
  areaTerreno: number | null;
  fracaoIdeal: number | null;
  situacao: SituacaoUnidade;
  motivoBloqueio: string | null;
  valor: number | null;
};
export type EtapaEspelho = { id: string; nome: string; blocos: { id: string; nome: string; unidades: UnidadeEspelho[] }[] };

const CLASSE = Object.fromEntries(SITUACOES_UNIDADE.map((s) => [s.id, s.classe])) as Record<SituacaoUnidade, string>;
const m2 = (v: number | null) => (v === null ? "—" : `${v.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} m²`);

export function GradeEspelho({
  etapas,
  empreendimento,
  podeGerenciar,
  tabela,
  perfil,
  base,
}: {
  etapas: EtapaEspelho[];
  empreendimento: { nome: string; cidade: string; uf: string; statusObra: string; percentualObra: number };
  podeGerenciar: boolean;
  tabela: string | null;
  perfil: Perfil;
  base: string;
}) {
  const podeReservar = perfil === "GESTOR" || perfil === "IMOBILIARIA" || perfil === "CORRETOR";
  const router = useRouter();
  const [sel, setSel] = useState<(UnidadeEspelho & { local: string }) | null>(null);
  const [motivo, setMotivo] = useState("");
  const [pendente, startTransition] = useTransition();

  const vazio = etapas.every((e) => e.blocos.every((b) => b.unidades.length === 0));

  function acao(fn: () => Promise<{ ok: boolean; erro?: string }>, msg: string) {
    startTransition(async () => {
      const r = await fn();
      if (!r.ok) return void toast.error(r.erro);
      toast.success(msg);
      setSel(null);
      setMotivo("");
      router.refresh();
    });
  }

  if (vazio) return <p className="py-10 text-center text-sm text-muted-foreground">Nenhuma unidade encontrada com estes filtros.</p>;

  return (
    <div className="grid gap-6">
      {etapas.map((etapa) =>
        etapa.blocos.some((b) => b.unidades.length) ? (
          <section key={etapa.id} className="grid gap-3">
            <h2 className="text-lg font-semibold">{etapa.nome}</h2>
            {etapa.blocos
              .filter((b) => b.unidades.length)
              .map((bloco) => (
                <div key={bloco.id} className="rounded-lg border bg-card p-3">
                  <p className="mb-2 text-sm font-medium">
                    {bloco.nome} <span className="text-muted-foreground">· {bloco.unidades.length} unidades</span>
                  </p>
                  <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-1.5">
                    {bloco.unidades.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => setSel({ ...u, local: `${etapa.nome} · ${bloco.nome}` })}
                        className={cn(
                          "flex flex-col items-center rounded-md px-1 py-2 text-center shadow-sm transition hover:scale-105 hover:shadow focus-visible:outline-2 focus-visible:outline-ring print:shadow-none",
                          CLASSE[u.situacao],
                        )}
                        aria-label={`Unidade ${u.numero}, ${NOME_SITUACAO_UNIDADE[u.situacao]}`}
                        data-situacao={u.situacao}
                      >
                        <span className="text-sm font-semibold">{u.numero}</span>
                        <span className="text-[10px] leading-tight opacity-90">{u.tipologia.replace("Casa ", "")}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
          </section>
        ) : null,
      )}

      <Dialog open={!!sel} onOpenChange={(o) => !o && setSel(null)}>
        <DialogContent className="sm:max-w-md">
          {sel && (
            <>
              <DialogHeader>
                <DialogTitle>Unidade {sel.numero}</DialogTitle>
                <DialogDescription>
                  {empreendimento.nome} · {sel.local}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-3 text-sm">
                <span className={cn("w-fit rounded-full px-2.5 py-0.5 text-xs font-medium", CLASSE[sel.situacao])}>
                  {NOME_SITUACAO_UNIDADE[sel.situacao]}
                </span>
                {sel.motivoBloqueio && <p className="rounded-md bg-muted p-2 text-xs">Motivo do bloqueio: {sel.motivoBloqueio}</p>}
                {perfil !== "CLIENTE" && (
                  <div className="rounded-md bg-primary/10 p-3">
                    <p className="text-xs text-muted-foreground">Preço {tabela ? `(${tabela})` : ""}</p>
                    <p className="text-xl font-semibold" data-testid="preco-unidade">
                      {sel.valor !== null ? formatarMoeda(sel.valor) : "Sem preço na tabela vigente"}
                    </p>
                  </div>
                )}
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
                  <dt className="text-muted-foreground">Tipologia</dt>
                  <dd>{sel.tipologia}</dd>
                  {sel.andar !== null && (
                    <>
                      <dt className="text-muted-foreground">Andar</dt>
                      <dd>{sel.andar}</dd>
                    </>
                  )}
                  <dt className="text-muted-foreground">Área privativa</dt>
                  <dd>{m2(sel.areaPrivativa)}</dd>
                  <dt className="text-muted-foreground">Área total</dt>
                  <dd>{m2(sel.areaTotal)}</dd>
                  <dt className="text-muted-foreground">Área do terreno</dt>
                  <dd>{m2(sel.areaTerreno)}</dd>
                  <dt className="text-muted-foreground">Fração ideal</dt>
                  <dd>{sel.fracaoIdeal ?? "—"}</dd>
                  <dt className="text-muted-foreground">Empreendimento</dt>
                  <dd>
                    {empreendimento.cidade}/{empreendimento.uf} · {empreendimento.statusObra} ({empreendimento.percentualObra}%)
                  </dd>
                </dl>
                {podeGerenciar && sel.situacao === "DISPONIVEL" && (
                  <div className="grid gap-2 rounded-md border p-3">
                    <p className="text-xs font-medium">Bloquear unidade</p>
                    <Input placeholder="Motivo do bloqueio" value={motivo} onChange={(e) => setMotivo(e.target.value)} />
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={pendente}
                      onClick={() => acao(() => bloquearUnidadeAction(sel.id, motivo), "Unidade bloqueada.")}
                    >
                      <Lock /> Bloquear
                    </Button>
                  </div>
                )}
                {podeGerenciar && sel.situacao === "BLOQUEADA" && (
                  <Button variant="outline" size="sm" disabled={pendente} onClick={() => acao(() => desbloquearUnidadeAction(sel.id), "Unidade liberada.")}>
                    <LockOpen /> Desbloquear
                  </Button>
                )}
              </div>
              <DialogFooter>
                {podeReservar && sel.situacao === "DISPONIVEL" && sel.valor !== null ? (
                  <Button asChild>
                    <Link href={`${base}/reservas/nova?unidade=${sel.id}`}>Iniciar reserva</Link>
                  </Button>
                ) : (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span tabIndex={0}>
                        <Button disabled>Iniciar reserva</Button>
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      {!podeReservar ? "Seu perfil não faz reservas" : sel.situacao !== "DISPONIVEL" ? "Unidade indisponível" : "Sem preço na tabela vigente"}
                    </TooltipContent>
                  </Tooltip>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
