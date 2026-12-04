"use client";

import { useState, useTransition } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { StatusAssinatura } from "@/generated/prisma/enums";
import { PLANOS_SAAS } from "@/modules/saas/planos.regras";
import { formatarData, formatarMoeda } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  atualizarEmpresaSaasAction,
  excluirEmpresaSaasAction,
  renomearEmpresaSaasAction,
} from "./actions";

type EmpresaSuperUI = {
  id: string;
  nome: string;
  slug: string;
  tipo: string;
  plano: string;
  statusAssinatura: StatusAssinatura;
  valorMensal: number;
  ativa: boolean;
  aceiteTermosEm: string | null;
  criadoEm: string;
  usuarios: number;
  leads: number;
  empreendimentos: number;
  reservas: number;
};

export function ListaEmpresasSuperAdmin({ empresas }: { empresas: EmpresaSuperUI[] }) {
  const [pendente, startTransition] = useTransition();
  const [editando, setEditando] = useState<{ id: string; nome: string; slug: string } | null>(null);

  function atualizar(id: string, dados: { plano?: string; ativa?: boolean; statusAssinatura?: StatusAssinatura; bloqueadaMotivo?: string | null }) {
    startTransition(async () => {
      const r = await atualizarEmpresaSaasAction(id, dados);
      if (!r.ok) return void toast.error(r.erro);
      toast.success("Empresa atualizada.");
    });
  }

  function salvarEdicao() {
    if (!editando) return;
    startTransition(async () => {
      const r = await renomearEmpresaSaasAction(editando.id, editando.nome, editando.slug);
      if (!r.ok) return void toast.error(r.erro);
      toast.success("Nome e slug da empresa atualizados!");
      setEditando(null);
    });
  }

  function excluir(e: EmpresaSuperUI) {
    if (!window.confirm(`Tem certeza que deseja EXCLUIR permanentemente a empresa "${e.nome}" e todos os seus dados?`)) {
      return;
    }
    startTransition(async () => {
      const r = await excluirEmpresaSaasAction(e.id);
      if (!r.ok) return void toast.error(r.erro);
      toast.success(`Empresa "${e.nome}" excluída.`);
    });
  }

  return (
    <div className="grid gap-3">
      {empresas.map((e) => (
        <Card key={e.id}>
          <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4 text-sm">
            <div>
              <p className="flex items-center gap-2 font-semibold">
                {e.nome}
                <Badge variant={e.ativa ? "default" : "destructive"}>{e.ativa ? "Ativa" : "Bloqueada"}</Badge>
                <Badge variant="outline">{e.statusAssinatura}</Badge>
              </p>
              <p className="text-xs text-muted-foreground">
                slug: <code>{e.slug}</code> · {e.tipo} · {e.usuarios} usuário(s) · {e.leads} lead(s) · {e.empreendimentos} empreendimento(s) ·{" "}
                {e.reservas} reserva(s)
              </p>
              <p className="text-xs text-muted-foreground">
                Criada em {formatarData(new Date(e.criadoEm))} · Mensalidade: <strong>{formatarMoeda(e.valorMensal)}</strong>
                {e.aceiteTermosEm ? ` · LGPD aceita em ${formatarData(new Date(e.aceiteTermosEm))}` : ""}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={e.plano}
                disabled={pendente}
                onChange={(ev) => atualizar(e.id, { plano: ev.target.value, statusAssinatura: ev.target.value === "teste" ? "TRIAL" : "ATIVA" })}
                className="h-8 rounded-md border bg-background px-2 text-xs"
              >
                {PLANOS_SAAS.map((p) => (
                  <option key={p.codigo} value={p.codigo}>
                    {p.nome}
                  </option>
                ))}
              </select>
              <Button
                size="sm"
                variant="outline"
                disabled={pendente}
                title="Renomear empresa / alterar slug"
                onClick={() => setEditando({ id: e.id, nome: e.nome, slug: e.slug })}
              >
                <Pencil className="size-3.5" /> Editar
              </Button>
              <Button
                size="sm"
                variant={e.ativa ? "destructive" : "outline"}
                disabled={pendente}
                onClick={() =>
                  atualizar(e.id, {
                    ativa: !e.ativa,
                    statusAssinatura: e.ativa ? "INADIMPLENTE" : "ATIVA",
                    bloqueadaMotivo: e.ativa ? "Bloqueada pelo Super-Admin" : null,
                  })
                }
              >
                {e.ativa ? "Bloquear" : "Liberar"}
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="size-8 text-muted-foreground hover:text-destructive"
                disabled={pendente}
                title="Excluir empresa permanentemente"
                aria-label={`Excluir ${e.nome}`}
                onClick={() => excluir(e)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}

      <Dialog open={!!editando} onOpenChange={(o) => !o && setEditando(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar empresa</DialogTitle>
          </DialogHeader>
          {editando && (
            <div className="grid gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="sa-nome">Nome da empresa</Label>
                <Input
                  id="sa-nome"
                  value={editando.nome}
                  onChange={(ev) => setEditando({ ...editando, nome: ev.target.value })}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="sa-slug">Slug (Vitrine pública /vitrine/slug)</Label>
                <Input
                  id="sa-slug"
                  value={editando.slug}
                  onChange={(ev) => setEditando({ ...editando, slug: ev.target.value })}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditando(null)}>
              Cancelar
            </Button>
            <Button disabled={pendente} onClick={salvarEdicao}>
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
