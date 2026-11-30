"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { salvarImobiliariaAction } from "@/app/actions/empreendimentos";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export type ImobLinha = { id: string; razaoSocial: string; nomeFantasia: string; cnpj: string; creci: string | null; email: string | null; telefone: string | null; ativa: boolean; usuarios: number; leads: number };
type Form = Omit<ImobLinha, "usuarios" | "leads">;
const VAZIO: Form = { id: "", razaoSocial: "", nomeFantasia: "", cnpj: "", creci: "", email: "", telefone: "", ativa: true };
const cnpjFmt = (c: string) => c.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");

export function GerenciarImobiliarias({ imobiliarias }: { imobiliarias: ImobLinha[] }) {
  const router = useRouter();
  const [f, setF] = useState<Form | null>(null);
  const [pendente, startTransition] = useTransition();

  function salvar() {
    if (!f) return;
    startTransition(async () => {
      const { id, ...dados } = f;
      const r = await salvarImobiliariaAction(id || null, dados);
      if (!r.ok) return void toast.error(r.erro);
      toast.success("Imobiliária salva.");
      setF(null);
      router.refresh();
    });
  }

  const campo = (k: keyof Form, rotulo: string) => (
    <div className="grid gap-1.5">
      <Label htmlFor={`i-${k}`}>{rotulo}</Label>
      <Input id={`i-${k}`} value={String(f?.[k] ?? "")} onChange={(e) => f && setF({ ...f, [k]: e.target.value })} />
    </div>
  );

  return (
    <Card>
      <CardContent className="grid gap-3">
        <div className="flex justify-end">
          <Button onClick={() => setF({ ...VAZIO })}>
            <Plus /> Nova imobiliária
          </Button>
        </div>
        <ul className="divide-y">
          {imobiliarias.map((i) => (
            <li key={i.id} className="flex items-center gap-3 py-2 text-sm">
              <div className="flex-1">
                <p className="font-medium">
                  {i.nomeFantasia} {!i.ativa && <Badge variant="outline">Inativa</Badge>}
                </p>
                <p className="text-xs text-muted-foreground">
                  {i.razaoSocial} · CNPJ {cnpjFmt(i.cnpj)} · {i.usuarios} usuário(s) · {i.leads} lead(s)
                </p>
              </div>
              <Button variant="ghost" size="icon" aria-label={`Editar ${i.nomeFantasia}`} onClick={() => setF({ ...i })}>
                <Pencil />
              </Button>
            </li>
          ))}
        </ul>
      </CardContent>
      <Dialog open={!!f} onOpenChange={(o) => !o && setF(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{f?.id ? "Editar imobiliária" : "Nova imobiliária"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3">
            {campo("nomeFantasia", "Nome fantasia")}
            {campo("razaoSocial", "Razão social")}
            <div className="grid grid-cols-2 gap-3">
              {campo("cnpj", "CNPJ")}
              {campo("creci", "CRECI")}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {campo("email", "E-mail")}
              {campo("telefone", "Telefone")}
            </div>
            <label className="flex items-center gap-2 text-sm">
              <Switch checked={f?.ativa ?? true} onCheckedChange={(v) => f && setF({ ...f, ativa: v })} /> Ativa
            </label>
          </div>
          <DialogFooter>
            <Button onClick={salvar} disabled={pendente}>
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
