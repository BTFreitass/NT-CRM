"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Shield } from "lucide-react";
import { toast } from "sonner";
import { formatarMoeda } from "@/lib/format";
import { criarSeguroAction } from "@/app/actions/operacional";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SeguroUI {
  id: string;
  tipo: string;
  seguradora: string;
  apolice: string | null;
  clienteNome: string;
  imovelReferencia: string;
  valorPremio: number;
  vigenciaInicio: string;
  vigenciaFim: string;
  status: string;
}

export function PainelSeguros({ seguros }: { seguros: SeguroUI[] }) {
  const router = useRouter();
  const [pendente, startTransition] = useTransition();

  function criar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const r = await criarSeguroAction(fd);
      if (!r.ok) return void toast.error(r.erro);
      toast.success("Seguro cadastrado!");
      form.reset();
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <Shield className="size-6 text-primary" />
          Seguros Imobiliários
        </h1>
        <p className="text-sm text-muted-foreground">
          Controle apólices e cotações de Seguro Fiança, Incêndio e Habitacional com acompanhamento de vigência e renovações.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-4 h-fit">
          <CardHeader>
            <CardTitle className="text-base">Nova apólice / cotação</CardTitle>
            <CardDescription>Registre seguros vinculados aos imóveis e contratos.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={criar} className="grid gap-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="grid gap-1">
                  <Label className="text-xs">Tipo</Label>
                  <select name="tipo" className="h-9 rounded-md border bg-background px-2 text-sm">
                    <option value="FIANCA">Seguro Fiança</option>
                    <option value="INCENDIO">Seguro Incêndio</option>
                    <option value="HABITACIONAL">Habitacional</option>
                  </select>
                </div>
                <div className="grid gap-1">
                  <Label className="text-xs">Status</Label>
                  <select name="status" className="h-9 rounded-md border bg-background px-2 text-sm">
                    <option value="ATIVO">Ativo</option>
                    <option value="COTACAO">Cotação</option>
                    <option value="RENOVAR">A Renovar</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="grid gap-1">
                  <Label className="text-xs">Seguradora *</Label>
                  <Input name="seguradora" required placeholder="Ex.: Porto Seguro" />
                </div>
                <div className="grid gap-1">
                  <Label className="text-xs">Nº Apólice</Label>
                  <Input name="apolice" placeholder="AP-98765" />
                </div>
              </div>
              <div className="grid gap-1">
                <Label className="text-xs">Cliente *</Label>
                <Input name="clienteNome" required placeholder="Nome do inquilino ou comprador" />
              </div>
              <div className="grid gap-1">
                <Label className="text-xs">Imóvel / Unidade *</Label>
                <Input name="imovelReferencia" required placeholder="Ex.: Apto 204 · Atalaia" />
              </div>
              <div className="grid gap-1">
                <Label className="text-xs">Valor do prêmio anual (R$) *</Label>
                <Input name="valorPremio" inputMode="decimal" required placeholder="1200" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="grid gap-1">
                  <Label className="text-xs">Início vigência *</Label>
                  <Input name="vigenciaInicio" type="date" required />
                </div>
                <div className="grid gap-1">
                  <Label className="text-xs">Fim vigência *</Label>
                  <Input name="vigenciaFim" type="date" required />
                </div>
              </div>
              <Button type="submit" disabled={pendente} className="gap-1.5">
                <Plus className="size-4" /> Salvar seguro
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="grid content-start gap-3 lg:col-span-8">
          {seguros.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">Nenhum seguro cadastrado ainda.</CardContent>
            </Card>
          ) : (
            seguros.map((s) => (
              <Card key={s.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm">
                  <div>
                    <p className="flex flex-wrap items-center gap-2 font-semibold">
                      <Badge variant="outline" className="text-[10px]">{s.tipo}</Badge>
                      {s.clienteNome} · {s.imovelReferencia}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {s.seguradora} {s.apolice ? `· Apólice ${s.apolice}` : ""} · Vigência:{" "}
                      {new Date(s.vigenciaInicio).toLocaleDateString("pt-BR")} até{" "}
                      {new Date(s.vigenciaFim).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{formatarMoeda(s.valorPremio)}</span>
                    <Badge variant={s.status === "ATIVO" ? "default" : "secondary"}>{s.status}</Badge>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
