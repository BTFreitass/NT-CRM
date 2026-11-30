"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { salvarEmpreendimentoAction } from "@/app/actions/empreendimentos";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

export type DadosEmpreendimento = {
  id: string;
  nome: string;
  cidade: string;
  uf: string;
  endereco: string | null;
  statusObra: string;
  percentualObra: number;
  previsaoEntrega: string | null;
  descricao: string | null;
  ativo: boolean;
  imobiliariaIds: string[];
};

const VAZIO: Omit<DadosEmpreendimento, "id"> = {
  nome: "",
  cidade: "",
  uf: "",
  endereco: "",
  statusObra: "Lançamento",
  percentualObra: 0,
  previsaoEntrega: "",
  descricao: "",
  ativo: true,
  imobiliariaIds: [],
};

export function FormEmpreendimento({ atual, imobiliarias }: { atual?: DadosEmpreendimento; imobiliarias: { id: string; nome: string }[] }) {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const [f, setF] = useState(atual ?? { ...VAZIO, id: "" });
  const [pendente, startTransition] = useTransition();
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF({ ...f, [k]: v });

  function salvar() {
    startTransition(async () => {
      const { id, ...dados } = f;
      const r = await salvarEmpreendimentoAction(atual ? id : null, dados);
      if (!r.ok) return void toast.error(r.erro);
      toast.success(atual ? "Empreendimento atualizado." : "Empreendimento criado.");
      setAberto(false);
      if (!atual) router.push(`/gestor/empreendimentos/${r.data}`);
      else router.refresh();
    });
  }

  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>
        {atual ? (
          <Button variant="outline" size="sm">
            <Pencil /> Editar dados
          </Button>
        ) : (
          <Button>
            <Plus /> Novo empreendimento
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{atual ? "Editar empreendimento" : "Novo empreendimento"}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="e-nome">Nome</Label>
            <Input id="e-nome" value={f.nome} onChange={(e) => set("nome", e.target.value)} />
          </div>
          <div className="grid grid-cols-[1fr_5rem] gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="e-cidade">Cidade</Label>
              <Input id="e-cidade" value={f.cidade} onChange={(e) => set("cidade", e.target.value)} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="e-uf">UF</Label>
              <Input id="e-uf" maxLength={2} value={f.uf} onChange={(e) => set("uf", e.target.value.toUpperCase())} />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="e-end">Endereço</Label>
            <Input id="e-end" value={f.endereco ?? ""} onChange={(e) => set("endereco", e.target.value)} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="e-status">Status da obra</Label>
              <Input id="e-status" value={f.statusObra} onChange={(e) => set("statusObra", e.target.value)} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="e-perc">% da obra</Label>
              <Input id="e-perc" type="number" min={0} max={100} value={f.percentualObra} onChange={(e) => set("percentualObra", Number(e.target.value))} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="e-entrega">Entrega</Label>
              <Input id="e-entrega" type="date" value={f.previsaoEntrega ?? ""} onChange={(e) => set("previsaoEntrega", e.target.value)} />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="e-desc">Descrição</Label>
            <Textarea id="e-desc" rows={3} value={f.descricao ?? ""} onChange={(e) => set("descricao", e.target.value)} />
          </div>
          {imobiliarias.length > 0 && (
            <div className="grid gap-1.5">
              <Label>Imobiliárias que vendem este empreendimento</Label>
              <div className="grid gap-1.5">
                {imobiliarias.map((i) => (
                  <label key={i.id} className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={f.imobiliariaIds.includes(i.id)}
                      onCheckedChange={(v) => set("imobiliariaIds", v ? [...f.imobiliariaIds, i.id] : f.imobiliariaIds.filter((x) => x !== i.id))}
                    />
                    {i.nome}
                  </label>
                ))}
              </div>
            </div>
          )}
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={f.ativo} onCheckedChange={(v) => set("ativo", v)} /> Ativo (aparece para corretores)
          </label>
        </div>
        <DialogFooter>
          <Button onClick={salvar} disabled={pendente}>
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
