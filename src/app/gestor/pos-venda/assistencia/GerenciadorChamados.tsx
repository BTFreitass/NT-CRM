"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import type { Prioridade, StatusChamado } from "@/generated/prisma/enums";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { atualizarChamadoAction } from "./actions";

type ChamadoUI = {
  id: string;
  protocolo: string;
  categoria: string;
  titulo: string;
  descricao: string;
  prioridade: Prioridade;
  status: StatusChamado;
  pessoaNome: string;
  unidadeResumo: string;
  dataVistoria: string;
  prazoConclusao: string;
  laudo: string;
  criadoEm: string;
};

const STATUS_OPCOES: { id: StatusChamado; label: string }[] = [
  { id: "ABERTO", label: "Aberto" },
  { id: "EM_ANALISE", label: "Em análise" },
  { id: "VISTORIA_AGENDADA", label: "Vistoria agendada" },
  { id: "EM_EXECUCAO", label: "Em execução" },
  { id: "CONCLUIDO", label: "Concluído" },
  { id: "CANCELADO", label: "Cancelado" },
];

function CardChamado({ c }: { c: ChamadoUI }) {
  const [pendente, startTransition] = useTransition();
  const [status, setStatus] = useState<StatusChamado>(c.status);
  const [dataVistoria, setDataVistoria] = useState(c.dataVistoria);
  const [prazoConclusao, setPrazoConclusao] = useState(c.prazoConclusao);
  const [laudo, setLaudo] = useState(c.laudo);

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const r = await atualizarChamadoAction(c.id, {
        status,
        dataVistoria: dataVistoria || null,
        prazoConclusao: prazoConclusao || null,
        laudo: laudo || null,
      });
      if (!r.ok) {
        toast.error(r.erro);
        return;
      }
      toast.success(`Chamado ${c.protocolo} atualizado.`);
    });
  }

  return (
    <Card>
      <CardContent className="grid gap-3 py-4 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-medium">
              <span className="font-mono text-xs text-muted-foreground mr-2">{c.protocolo}</span>
              {c.titulo}
            </p>
            <p className="text-xs text-muted-foreground">
              {c.pessoaNome} · {c.unidadeResumo} · {c.categoria} · Aberto em {new Date(c.criadoEm).toLocaleDateString("pt-BR")}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <Badge variant={c.prioridade === "ALTA" ? "destructive" : "outline"}>{c.prioridade}</Badge>
            <Badge variant={c.status === "CONCLUIDO" ? "default" : "secondary"}>{c.status.replace(/_/g, " ")}</Badge>
          </div>
        </div>
        <p className="text-muted-foreground">{c.descricao}</p>

        <form onSubmit={salvar} className="grid gap-3 rounded-md border bg-muted/30 p-3 sm:grid-cols-4">
          <div className="grid gap-1">
            <Label className="text-xs">Situação</Label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as StatusChamado)}
              className="flex h-8 rounded-md border bg-background px-2 text-xs"
            >
              {STATUS_OPCOES.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-1">
            <Label className="text-xs">Data da vistoria</Label>
            <Input type="date" className="h-8 text-xs" value={dataVistoria} onChange={(e) => setDataVistoria(e.target.value)} />
          </div>
          <div className="grid gap-1">
            <Label className="text-xs">Prazo de conclusão</Label>
            <Input type="date" className="h-8 text-xs" value={prazoConclusao} onChange={(e) => setPrazoConclusao(e.target.value)} />
          </div>
          <div className="flex items-end">
            <Button type="submit" size="sm" className="w-full h-8" disabled={pendente}>
              Salvar
            </Button>
          </div>
          <div className="sm:col-span-4 grid gap-1">
            <Label className="text-xs">Laudo / parecer técnico</Label>
            <Input
              className="h-8 text-xs"
              value={laudo}
              onChange={(e) => setLaudo(e.target.value)}
              placeholder="Descreva o parecer da vistoria ou reparo realizado..."
            />
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export function GerenciadorChamados({ chamados }: { chamados: ChamadoUI[] }) {
  if (chamados.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          Nenhum chamado de assistência técnica registrado.
        </CardContent>
      </Card>
    );
  }
  return (
    <div className="grid gap-3">
      {chamados.map((c) => (
        <CardChamado key={c.id} c={c} />
      ))}
    </div>
  );
}
