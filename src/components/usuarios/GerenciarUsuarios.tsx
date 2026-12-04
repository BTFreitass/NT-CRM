"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import type { Perfil } from "@/generated/prisma/enums";
import { salvarUsuarioAction } from "@/app/actions/usuarios";
import { formatarTelefone } from "@/lib/format";
import { PAINEIS } from "@/lib/paineis";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export type UsuarioLinha = {
  id: string;
  nome: string;
  email: string;
  telefone: string | null;
  creci: string | null;
  ativo: boolean;
  imobiliariaId: string | null;
  correspondenteId: string | null;
  imobiliaria: string | null;
  perfis: Perfil[];
  leads: number;
};

const PERFIS: Perfil[] = ["GESTOR", "COORDENADOR", "IMOBILIARIA", "CORRETOR", "CORRESPONDENTE", "CONSORCIO", "PDV"];
const sel = "h-9 w-full rounded-md border border-input bg-background px-2 text-sm shadow-xs";
type Form = Omit<UsuarioLinha, "imobiliaria" | "leads"> & { senha: string };

export function GerenciarUsuarios({
  perfilAtual,
  usuarios,
  imobiliarias,
  correspondentes,
}: {
  perfilAtual: "GESTOR" | "COORDENADOR" | "IMOBILIARIA" | "CORRESPONDENTE";
  usuarios: UsuarioLinha[];
  imobiliarias: { id: string; nomeFantasia: string }[];
  correspondentes: { id: string; razaoSocial: string }[];
}) {
  const router = useRouter();
  const [f, setF] = useState<Form | null>(null);
  const [pendente, startTransition] = useTransition();
  const soCorretor = perfilAtual === "IMOBILIARIA" || perfilAtual === "COORDENADOR";
  const soCorrespondente = perfilAtual === "CORRESPONDENTE";
  const perfilRestrito = soCorretor || soCorrespondente;

  const novo = (): Form => ({
    id: "",
    nome: "",
    email: "",
    telefone: "",
    creci: "",
    ativo: true,
    imobiliariaId: soCorretor ? (imobiliarias[0]?.id ?? null) : null,
    correspondenteId: soCorrespondente ? (correspondentes[0]?.id ?? null) : null,
    perfis: soCorrespondente ? ["CORRESPONDENTE"] : ["CORRETOR"],
    senha: "",
  });

  function salvar() {
    if (!f) return;
    startTransition(async () => {
      const { id, ...dados } = f;
      const r = await salvarUsuarioAction(perfilAtual, id || null, dados);
      if (!r.ok) return void toast.error(r.erro);
      toast.success(id ? "Usuário atualizado." : "Usuário criado. Passe o e-mail e a senha inicial para a pessoa.");
      setF(null);
      router.refresh();
    });
  }

  return (
    <Card>
      <CardContent className="grid gap-3">
        <div className="flex justify-end">
          <Button onClick={() => setF(novo())}>
            <Plus /> {soCorrespondente ? "Novo analista" : soCorretor ? "Novo corretor" : "Novo usuário"}
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr className="border-b">
                <th className="py-2 text-left">Nome</th>
                <th className="py-2 text-left">Perfis</th>
                <th className="py-2 text-left">Imobiliária</th>
                <th className="py-2 text-right">Leads</th>
                <th className="py-2 text-left">Situação</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id} className="border-b last:border-0">
                  <td className="py-2">
                    <p className="font-medium">{u.nome}</p>
                    <p className="text-xs text-muted-foreground">
                      {u.email}
                      {u.telefone && ` · ${formatarTelefone(u.telefone)}`}
                      {u.creci && ` · CRECI ${u.creci}`}
                    </p>
                  </td>
                  <td className="py-2">
                    <div className="flex flex-wrap gap-1">
                      {u.perfis.map((p) => (
                        <Badge key={p} variant="secondary">
                          {PAINEIS[p].nome}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="py-2 text-muted-foreground">{u.imobiliaria ?? "—"}</td>
                  <td className="py-2 text-right tabular-nums">{u.leads}</td>
                  <td className="py-2">{u.ativo ? <Badge className="bg-green-600 text-white">Ativo</Badge> : <Badge variant="outline">Inativo</Badge>}</td>
                  <td className="py-2 text-right">
                    <Button variant="ghost" size="icon" aria-label={`Editar ${u.nome}`} onClick={() => setF({ ...u, telefone: u.telefone ?? "", creci: u.creci ?? "", senha: "" })}>
                      <Pencil />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>

      <Dialog open={!!f} onOpenChange={(o) => !o && setF(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {f?.id ? "Editar usuário" : soCorrespondente ? "Novo analista" : soCorretor ? "Novo corretor" : "Novo usuário"}
            </DialogTitle>
          </DialogHeader>
          {f && (
            <div className="grid gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="u-nome">Nome completo</Label>
                <Input id="u-nome" value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="u-email">E-mail (login)</Label>
                <Input id="u-email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="u-tel">Telefone</Label>
                  <Input id="u-tel" value={f.telefone ?? ""} onChange={(e) => setF({ ...f, telefone: e.target.value })} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="u-creci">CRECI</Label>
                  <Input id="u-creci" value={f.creci ?? ""} onChange={(e) => setF({ ...f, creci: e.target.value })} />
                </div>
              </div>
              {!perfilRestrito && (
                <>
                  <div className="grid gap-1.5">
                    <Label>Perfis de acesso</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {PERFIS.map((p) => (
                        <label key={p} className="flex items-center gap-2 text-sm">
                          <Checkbox
                            checked={f.perfis.includes(p)}
                            onCheckedChange={(v) => setF({ ...f, perfis: v ? [...f.perfis, p] : f.perfis.filter((x) => x !== p) })}
                          />
                          {PAINEIS[p].nome}
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="u-imob">Imobiliária</Label>
                    <select id="u-imob" className={sel} value={f.imobiliariaId ?? ""} onChange={(e) => setF({ ...f, imobiliariaId: e.target.value || null })}>
                      <option value="">Nenhuma (corretor autônomo / interno)</option>
                      {imobiliarias.map((i) => (
                        <option key={i.id} value={i.id}>
                          {i.nomeFantasia}
                        </option>
                      ))}
                    </select>
                  </div>
                  {f.perfis.includes("CORRESPONDENTE") && (
                    <div className="grid gap-1.5">
                      <Label htmlFor="u-corr">Empresa correspondente</Label>
                      <select id="u-corr" className={sel} value={f.correspondenteId ?? ""} onChange={(e) => setF({ ...f, correspondenteId: e.target.value || null })}>
                        <option value="">Selecione…</option>
                        {correspondentes.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.razaoSocial}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </>
              )}
              <div className="grid gap-1.5">
                <Label htmlFor="u-senha">{f.id ? "Nova senha (deixe em branco para manter)" : "Senha inicial"}</Label>
                <Input id="u-senha" type="text" autoComplete="new-password" value={f.senha} onChange={(e) => setF({ ...f, senha: e.target.value })} placeholder="mínimo 8 caracteres" />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={f.ativo} onCheckedChange={(v) => setF({ ...f, ativo: v })} /> Ativo (pode entrar no sistema)
              </label>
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
