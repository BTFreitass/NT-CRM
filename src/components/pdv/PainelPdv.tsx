"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { ArrowDownCircle, LogIn, LogOut, Pause, Play, UserCheck, UserPlus } from "lucide-react";
import type { StatusPlantao } from "@/generated/prisma/enums";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { formatarTelefone } from "@/lib/format";
import { alterarStatusPlantaoAction, checkInAction, pularVezAction, registrarVisitanteAction } from "@/app/pdv/actions";

export type ResumoPdvUI = {
  corretorDaVez: { id: string; corretorNome: string; empreendimentoNome: string | null; atendimentos: number } | null;
  plantoesAtivos: {
    id: string;
    corretorId: string;
    corretorNome: string;
    empreendimentoNome: string | null;
    status: StatusPlantao;
    posicao: number;
    atendimentos: number;
    checkInEm: string;
  }[];
  corretoresForaDoPlantao: { id: string; nome: string }[];
  todosCorretores: { id: string; nome: string }[];
  empreendimentos: { id: string; nome: string }[];
  visitasHoje: {
    id: string;
    pessoaNome: string;
    telefone: string | null;
    corretorNome: string | null;
    empreendimentoNome: string | null;
    criadoEm: string;
  }[];
};

const LABEL_STATUS: Record<StatusPlantao, string> = {
  DISPONIVEL: "Disponível",
  EM_ATENDIMENTO: "Em atendimento",
  PAUSADO: "Pausado",
  ENCERRADO: "Encerrado",
};

export function PainelPdv({
  resumo,
  modo = "completo",
}: {
  resumo: ResumoPdvUI;
  modo?: "completo" | "recepcao" | "plantao";
}) {
  const [pendente, startTransition] = useTransition();

  // Form visitante
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [cpf, setCpf] = useState("");
  const [empreendimentoId, setEmpreendimentoId] = useState(resumo.empreendimentos[0]?.id ?? "");
  const [corretorOverride, setCorretorOverride] = useState("");
  const [observacoes, setObservacoes] = useState("");

  // Form check-in
  const [checkInCorretor, setCheckInCorretor] = useState(resumo.corretoresForaDoPlantao[0]?.id ?? "");
  const [checkInEmp, setCheckInEmp] = useState("");

  function enviarVisitante(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const r = await registrarVisitanteAction({
        nome,
        telefone,
        email: email || null,
        cpf: cpf || null,
        empreendimentoId,
        corretorId: corretorOverride || null,
        observacoes: observacoes || null,
      });
      if (!r.ok) {
        toast.error(r.erro);
        return;
      }
      toast.success(
        r.data.corretorNome
          ? `Visitante cadastrado e direcionado para ${r.data.corretorNome}!`
          : "Visitante cadastrado (sem corretor em plantão).",
      );
      setNome("");
      setTelefone("");
      setEmail("");
      setCpf("");
      setCorretorOverride("");
      setObservacoes("");
    });
  }

  function enviarCheckIn(e: React.FormEvent) {
    e.preventDefault();
    if (!checkInCorretor) return;
    startTransition(async () => {
      const r = await checkInAction({ corretorId: checkInCorretor, empreendimentoId: checkInEmp || null });
      if (!r.ok) {
        toast.error(r.erro);
        return;
      }
      toast.success("Check-in de plantão registrado.");
      setCheckInCorretor("");
    });
  }

  return (
    <div className="grid gap-6">
      {/* Destaque do Corretor da Vez */}
      <Card className="border-primary/40 bg-primary/5">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 py-5">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <UserCheck className="size-5" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Corretor da vez</p>
              {resumo.corretorDaVez ? (
                <p className="text-xl font-semibold">
                  {resumo.corretorDaVez.corretorNome}
                  <span className="ml-2 text-sm font-normal text-muted-foreground">
                    · {resumo.corretorDaVez.empreendimentoNome ?? "Plantão geral"} ({resumo.corretorDaVez.atendimentos} atendimentos)
                  </span>
                </p>
              ) : (
                <p className="text-base text-muted-foreground">Nenhum corretor disponível no plantão agora.</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Badge variant="secondary">{resumo.plantoesAtivos.length} no plantão</Badge>
            <Badge variant="outline">{resumo.visitasHoje.length} visitas hoje</Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        {(modo === "completo" || modo === "recepcao") && (
          <Card className={modo === "recepcao" ? "lg:col-span-6" : "lg:col-span-5"}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <UserPlus className="size-4" /> Recepção rápida de visitante
              </CardTitle>
              <CardDescription>
                Cadastra o visitante como lead de estande e direciona automaticamente para o corretor da vez.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={enviarVisitante} className="grid gap-3.5">
                <div className="grid gap-1.5">
                  <Label htmlFor="pdv-nome">Nome do visitante</Label>
                  <Input id="pdv-nome" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome completo" required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="grid gap-1.5">
                    <Label htmlFor="pdv-tel">Telefone / WhatsApp</Label>
                    <Input id="pdv-tel" value={telefone} onChange={(e) => setTelefone(e.target.value)} placeholder="(79) 99999-0000" required />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="pdv-cpf">CPF (opcional)</Label>
                    <Input id="pdv-cpf" value={cpf} onChange={(e) => setCpf(e.target.value)} placeholder="Somente números" />
                  </div>
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="pdv-email">E-mail (opcional)</Label>
                  <Input id="pdv-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="visitante@email.com" />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="pdv-emp">Empreendimento de interesse</Label>
                  <select
                    id="pdv-emp"
                    value={empreendimentoId}
                    onChange={(e) => setEmpreendimentoId(e.target.value)}
                    className="flex h-9 w-full rounded-md border bg-background px-3 text-sm"
                    required
                  >
                    <option value="">Selecione...</option>
                    {resumo.empreendimentos.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.nome}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="pdv-corretor">Corretor (deixe vazio para usar o Corretor da Vez)</Label>
                  <select
                    id="pdv-corretor"
                    value={corretorOverride}
                    onChange={(e) => setCorretorOverride(e.target.value)}
                    className="flex h-9 w-full rounded-md border bg-background px-3 text-sm"
                  >
                    <option value="">
                      Automático ({resumo.corretorDaVez ? resumo.corretorDaVez.corretorNome : "Roleta geral"})
                    </option>
                    {resumo.todosCorretores.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nome}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="pdv-obs">Observações</Label>
                  <Input id="pdv-obs" value={observacoes} onChange={(e) => setObservacoes(e.target.value)} placeholder="Ex.: Procura 2 quartos com varanda" />
                </div>
                <Button type="submit" disabled={pendente}>
                  Registrar visita e chamar corretor
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {(modo === "completo" || modo === "plantao") && (
          <Card className={modo === "plantao" ? "lg:col-span-12" : "lg:col-span-7"}>
            <CardHeader>
              <CardTitle className="text-base">Fila do plantão (Corretor da vez)</CardTitle>
              <CardDescription>Faça check-in dos corretores no estande e controle a ordem de atendimento.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <form onSubmit={enviarCheckIn} className="flex flex-wrap items-end gap-2 rounded-md border p-3">
                <div className="grid flex-1 min-w-44 gap-1">
                  <Label htmlFor="ci-corretor" className="text-xs">
                    Corretor para check-in
                  </Label>
                  <select
                    id="ci-corretor"
                    value={checkInCorretor}
                    onChange={(e) => setCheckInCorretor(e.target.value)}
                    className="flex h-9 w-full rounded-md border bg-background px-3 text-sm"
                  >
                    <option value="">Selecione um corretor...</option>
                    {resumo.corretoresForaDoPlantao.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nome}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid flex-1 min-w-40 gap-1">
                  <Label htmlFor="ci-emp" className="text-xs">
                    Estande / empreendimento
                  </Label>
                  <select
                    id="ci-emp"
                    value={checkInEmp}
                    onChange={(e) => setCheckInEmp(e.target.value)}
                    className="flex h-9 w-full rounded-md border bg-background px-3 text-sm"
                  >
                    <option value="">Plantão geral</option>
                    {resumo.empreendimentos.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.nome}
                      </option>
                    ))}
                  </select>
                </div>
                <Button type="submit" size="sm" disabled={pendente || !checkInCorretor}>
                  <LogIn className="size-4" /> Check-in
                </Button>
              </form>

              {resumo.plantoesAtivos.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">Nenhum corretor com check-in ativo no momento.</p>
              ) : (
                <div className="grid gap-2">
                  {resumo.plantoesAtivos.map((p, idx) => {
                    const ehDaVez = resumo.corretorDaVez?.id === p.id;
                    return (
                      <div
                        key={p.id}
                        className={`flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2.5 text-sm ${
                          ehDaVez ? "border-primary bg-primary/5" : ""
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="flex size-6 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                            {idx + 1}
                          </span>
                          <div>
                            <p className="font-medium">
                              {p.corretorNome}
                              {ehDaVez && <Badge className="ml-2">Da vez</Badge>}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {p.empreendimentoNome ?? "Plantão geral"} · {p.atendimentos} atend. · Check-in{" "}
                              {new Date(p.checkInEm).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant={p.status === "DISPONIVEL" ? "default" : "secondary"}>{LABEL_STATUS[p.status]}</Badge>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={pendente}
                            onClick={() =>
                              startTransition(async () => {
                                const novo: StatusPlantao = p.status === "DISPONIVEL" ? "PAUSADO" : "DISPONIVEL";
                                const r = await alterarStatusPlantaoAction(p.id, novo);
                                if (!r.ok) toast.error(r.erro);
                              })
                            }
                          >
                            {p.status === "DISPONIVEL" ? (
                              <>
                                <Pause className="size-3.5" /> Pausar
                              </>
                            ) : (
                              <>
                                <Play className="size-3.5" /> Disponível
                              </>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={pendente}
                            title="Mover para o final da fila"
                            onClick={() =>
                              startTransition(async () => {
                                const r = await pularVezAction(p.id);
                                if (!r.ok) toast.error(r.erro);
                                else toast.info(`${p.corretorNome} foi para o fim da fila.`);
                              })
                            }
                          >
                            <ArrowDownCircle className="size-4" /> Pular
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={pendente}
                            title="Encerrar plantão (check-out)"
                            onClick={() =>
                              startTransition(async () => {
                                const r = await alterarStatusPlantaoAction(p.id, "ENCERRADO");
                                if (!r.ok) toast.error(r.erro);
                                else toast.success(`Check-out de ${p.corretorNome} concluído.`);
                              })
                            }
                          >
                            <LogOut className="size-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {(modo === "completo" || modo === "recepcao") && (
          <Card className={modo === "recepcao" ? "lg:col-span-6" : "lg:col-span-12"}>
            <CardHeader>
              <CardTitle className="text-base">Visitantes recebidos hoje</CardTitle>
            </CardHeader>
            <CardContent>
              {resumo.visitasHoje.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhuma visita registrada hoje no estande.</p>
              ) : (
                <div className="grid gap-2">
                  {resumo.visitasHoje.map((v) => (
                    <div key={v.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm">
                      <div>
                        <p className="font-medium">{v.pessoaNome}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatarTelefone(v.telefone)} · {v.empreendimentoNome ?? "—"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Badge variant="outline">{v.corretorNome ?? "Sem corretor"}</Badge>
                        <span>{new Date(v.criadoEm).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
