"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { salvarModeloAction } from "@/app/actions/contratos";
import { textoParaHtml } from "@/modules/contratos/contratos.render";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

type Modelo = { id: string; nome: string; conteudo: string; empreendimentoId: string; ativo: boolean; empreendimento: string | null; usos: number };
const sel = "h-9 w-full rounded-md border border-input bg-background px-2 text-sm shadow-xs";

export function EditorModelos({ modelos, empreendimentos, variaveis }: { modelos: Modelo[]; empreendimentos: { id: string; nome: string }[]; variaveis: Record<string, string> }) {
  const router = useRouter();
  const [f, setF] = useState<Modelo | null>(null);
  const [previa, setPrevia] = useState(false);
  const [pendente, startTransition] = useTransition();

  function salvar() {
    if (!f) return;
    startTransition(async () => {
      const r = await salvarModeloAction(f.id || null, f);
      if (!r.ok) return void toast.error(r.erro);
      toast.success("Modelo salvo.");
      setF(null);
      router.refresh();
    });
  }

  return (
    <Card>
      <CardContent className="grid gap-3">
        <div className="flex justify-end">
          <Button onClick={() => setF({ id: "", nome: "", conteudo: "# TÍTULO\n\nComprador: **{{cliente.nome}}**, CPF {{cliente.cpf}}.\n", empreendimentoId: "", ativo: true, empreendimento: null, usos: 0 })}>
            <Plus /> Novo modelo
          </Button>
        </div>
        <ul className="divide-y">
          {modelos.map((m) => (
            <li key={m.id} className="flex items-center gap-3 py-2 text-sm">
              <div className="flex-1">
                <p className="font-medium">
                  {m.nome} {!m.ativo && <Badge variant="outline">Inativo</Badge>}
                </p>
                <p className="text-xs text-muted-foreground">
                  {m.empreendimento ?? "Todos os empreendimentos"} · usado em {m.usos} contrato(s)
                </p>
              </div>
              <Button variant="ghost" size="icon" aria-label={`Editar ${m.nome}`} onClick={() => setF(m)}>
                <Pencil />
              </Button>
            </li>
          ))}
        </ul>
      </CardContent>
      <Dialog open={!!f} onOpenChange={(o) => !o && setF(null)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-5xl">
          <DialogHeader>
            <DialogTitle>{f?.id ? "Editar modelo" : "Novo modelo"}</DialogTitle>
          </DialogHeader>
          {f && (
            <div className="grid gap-4 lg:grid-cols-[1fr_16rem]">
              <div className="grid gap-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="grid gap-1.5">
                    <Label htmlFor="m-nome">Nome</Label>
                    <Input id="m-nome" value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="m-emp">Empreendimento</Label>
                    <select id="m-emp" className={sel} value={f.empreendimentoId} onChange={(e) => setF({ ...f, empreendimentoId: e.target.value })}>
                      <option value="">Todos</option>
                      {empreendimentos.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.nome}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="m-texto">Texto (# título, ## seção, **negrito**, - lista)</Label>
                  <Button variant="link" size="sm" className="h-auto p-0" onClick={() => setPrevia(!previa)}>
                    {previa ? "Editar" : "Pré-visualizar"}
                  </Button>
                </div>
                {previa ? (
                  <div className="max-h-[55vh] overflow-y-auto rounded-md border bg-white p-6 text-sm text-zinc-900 [&_h1]:mb-3 [&_h1]:text-center [&_h1]:text-lg [&_h1]:font-bold [&_h2]:mt-4 [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_p]:mb-2" dangerouslySetInnerHTML={{ __html: textoParaHtml(f.conteudo) }} />
                ) : (
                  <Textarea id="m-texto" rows={20} className="font-mono text-xs" value={f.conteudo} onChange={(e) => setF({ ...f, conteudo: e.target.value })} />
                )}
                <label className="flex items-center gap-2 text-sm">
                  <Switch checked={f.ativo} onCheckedChange={(v) => setF({ ...f, ativo: v })} /> Ativo
                </label>
              </div>
              <div className="grid content-start gap-1 text-xs">
                <p className="font-medium">Variáveis (clique para inserir)</p>
                {Object.entries(variaveis).map(([k, v]) => (
                  <button key={k} type="button" className="rounded px-1.5 py-1 text-left hover:bg-accent" onClick={() => setF({ ...f, conteudo: `${f.conteudo}{{${k}}}` })}>
                    <code className="text-primary">{`{{${k}}}`}</code>
                    <span className="block text-muted-foreground">{v}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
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
