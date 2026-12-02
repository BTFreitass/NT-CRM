"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, KeyRound, Plus } from "lucide-react";
import { toast } from "sonner";
import type { Perfil } from "@/generated/prisma/enums";
import { devolverChaveAction, retirarChaveAction } from "@/app/actions/operacional";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ChaveUI {
  id: string;
  codigoChave: string;
  imovelTitulo: string;
  responsavelNome: string;
  finalidade: string;
  status: string;
  retiradaEm: string;
  previsaoDevolucao: string | null;
  devolvidaEm: string | null;
}

export function PainelChaves({ perfil, nomePadrao, chaves }: { perfil: Perfil; nomePadrao: string; chaves: ChaveUI[] }) {
  const router = useRouter();
  const [pendente, startTransition] = useTransition();

  function registrar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const r = await retirarChaveAction(perfil, fd);
      if (!r.ok) return void toast.error(r.erro);
      toast.success("Retirada de chave registrada!");
      form.reset();
      router.refresh();
    });
  }

  function marcarDevolvida(id: string) {
    startTransition(async () => {
      const r = await devolverChaveAction(perfil, id);
      if (!r.ok) return void toast.error(r.erro);
      toast.success("Chave marcada como devolvida!");
      router.refresh();
    });
  }

  const emprestadas = chaves.filter((c) => c.status === "EMPRESTADA").length;

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <KeyRound className="size-6 text-primary" />
            Quadro de Chaves
          </h1>
          <p className="text-sm text-muted-foreground">Controle em tempo real de retirada e devolução de chaves para visitas e vistorias.</p>
        </div>
        <Badge variant={emprestadas > 0 ? "default" : "secondary"}>{emprestadas} chave(s) fora</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-4 h-fit">
          <CardHeader>
            <CardTitle className="text-base">Registrar retirada de chave</CardTitle>
            <CardDescription>Informe quem está saindo com a chave do imóvel.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={registrar} className="grid gap-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="grid gap-1">
                  <Label className="text-xs">Código chave *</Label>
                  <Input name="codigoChave" required placeholder="CH-104" />
                </div>
                <div className="grid gap-1">
                  <Label className="text-xs">Finalidade</Label>
                  <select name="finalidade" className="h-9 rounded-md border bg-background px-2 text-sm">
                    <option value="Visita">Visita</option>
                    <option value="Vistoria">Vistoria</option>
                    <option value="Fotos">Fotos / Vídeo</option>
                    <option value="Manutenção">Manutenção</option>
                  </select>
                </div>
              </div>
              <div className="grid gap-1">
                <Label className="text-xs">Imóvel / Unidade *</Label>
                <Input name="imovelTitulo" required placeholder="Ex.: Apto 302 · Vila Nova" />
              </div>
              <div className="grid gap-1">
                <Label className="text-xs">Responsável *</Label>
                <Input name="responsavelNome" required defaultValue={nomePadrao} />
              </div>
              <div className="grid gap-1">
                <Label className="text-xs">Previsão de devolução</Label>
                <Input name="previsaoDevolucao" type="datetime-local" />
              </div>
              <Button type="submit" disabled={pendente} className="gap-1.5">
                <Plus className="size-4" /> Registrar saída
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="grid content-start gap-3 lg:col-span-8">
          {chaves.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">Nenhuma movimentação de chave registrada ainda.</CardContent>
            </Card>
          ) : (
            chaves.map((c) => {
              const fora = c.status === "EMPRESTADA";
              return (
                <Card key={c.id} className={fora ? "border-amber-500/40" : ""}>
                  <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm">
                    <div>
                      <p className="flex items-center gap-2 font-semibold">
                        <Badge variant="outline" className="font-mono text-xs">{c.codigoChave}</Badge>
                        {c.imovelTitulo}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Responsável: <strong>{c.responsavelNome}</strong> · {c.finalidade} · Retirada:{" "}
                        {new Date(c.retiradaEm).toLocaleString("pt-BR")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {fora ? (
                        <Button size="sm" variant="outline" disabled={pendente} onClick={() => marcarDevolvida(c.id)} className="gap-1 text-xs">
                          <CheckCircle2 className="size-3.5 text-emerald-600" /> Marcar devolvida
                        </Button>
                      ) : (
                        <Badge variant="secondary" className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                          Devolvida {c.devolvidaEm ? new Date(c.devolvidaEm).toLocaleDateString("pt-BR") : ""}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
