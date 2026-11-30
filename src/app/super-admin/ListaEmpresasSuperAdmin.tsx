"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import type { StatusAssinatura } from "@/generated/prisma/enums";
import { PLANOS_SAAS } from "@/modules/saas/planos.regras";
import { formatarData, formatarMoeda } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { atualizarEmpresaSaasAction } from "./actions";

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

  function atualizar(id: string, dados: { plano?: string; ativa?: boolean; statusAssinatura?: StatusAssinatura; bloqueadaMotivo?: string | null }) {
    startTransition(async () => {
      const r = await atualizarEmpresaSaasAction(id, dados);
      if (!r.ok) return void toast.error(r.erro);
      toast.success("Empresa atualizada.");
    });
  }

  return (
    <div className="grid gap-3">
      {empresas.map((e) => (
        <Card key={e.id}>
          <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4 text-sm">
            <div>
              <p className="font-semibold flex items-center gap-2">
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
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
