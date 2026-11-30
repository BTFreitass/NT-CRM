"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Perfil } from "@/generated/prisma/enums";
import { atualizarRepasseAction } from "@/app/actions/repasses";
import { BANCOS } from "@/modules/precadastros/precadastros.schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Dados = Record<"correspondenteId" | "banco" | "numeroContrato" | "valorFinanciado" | "valorSubsidio" | "valorFgts" | "valorAvaliacao" | "dataAssinatura" | "dataRegistro" | "previsaoLiberacao" | "dataLiberacao" | "observacoes", string>;
const sel = "h-9 w-full rounded-md border border-input bg-background px-2 text-sm shadow-xs";

export function FormRepasse({ perfil, id, dados, podeEditar, correspondentes }: { perfil: Perfil; id: string; dados: Dados; podeEditar: boolean; correspondentes: { id: string; razaoSocial: string }[] }) {
  const router = useRouter();
  const [f, setF] = useState(dados);
  const [pendente, startTransition] = useTransition();
  const campo = (k: keyof Dados, rotulo: string, props: React.ComponentProps<typeof Input> = {}) => (
    <div className="grid gap-1.5">
      <Label htmlFor={`rp-${k}`}>{rotulo}</Label>
      <Input id={`rp-${k}`} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} {...props} />
    </div>
  );
  return (
    <Card>
      <CardContent className="grid gap-4">
        {!podeEditar && <p className="text-sm text-muted-foreground">Somente o correspondente ou o gestor editam os dados do repasse.</p>}
        <fieldset disabled={!podeEditar} className="grid gap-4">
          <div className="grid gap-3 sm:grid-cols-3">
            {correspondentes.length > 0 && (
              <div className="grid gap-1.5">
                <Label htmlFor="rp-corr">Correspondente</Label>
                <select id="rp-corr" className={sel} value={f.correspondenteId} onChange={(e) => setF({ ...f, correspondenteId: e.target.value })}>
                  <option value="">—</option>
                  {correspondentes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.razaoSocial}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="grid gap-1.5">
              <Label htmlFor="rp-banco">Banco</Label>
              <select id="rp-banco" className={sel} value={f.banco} onChange={(e) => setF({ ...f, banco: e.target.value })}>
                <option value="">—</option>
                {[...new Set([...(f.banco ? [f.banco] : []), ...BANCOS])].map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </div>
            {campo("numeroContrato", "Nº do contrato no banco")}
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            {campo("valorFinanciado", "Financiado (R$)", { inputMode: "decimal" })}
            {campo("valorSubsidio", "Subsídio (R$)", { inputMode: "decimal" })}
            {campo("valorFgts", "FGTS (R$)", { inputMode: "decimal" })}
            {campo("valorAvaliacao", "Avaliação (R$)", { inputMode: "decimal" })}
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            {campo("dataAssinatura", "Assinatura", { type: "date" })}
            {campo("dataRegistro", "Registro em cartório", { type: "date" })}
            {campo("previsaoLiberacao", "Previsão de liberação", { type: "date" })}
            {campo("dataLiberacao", "Liberação do recurso", { type: "date" })}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="rp-obs">Observações</Label>
            <Textarea id="rp-obs" rows={3} value={f.observacoes} onChange={(e) => setF({ ...f, observacoes: e.target.value })} />
          </div>
        </fieldset>
        {podeEditar && (
          <Button
            className="w-fit"
            disabled={pendente}
            onClick={() =>
              startTransition(async () => {
                const r = await atualizarRepasseAction(perfil, id, f);
                if (!r.ok) return void toast.error(r.erro);
                toast.success("Repasse atualizado.");
                router.refresh();
              })
            }
          >
            Salvar
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
