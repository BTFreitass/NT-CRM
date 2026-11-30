import Link from "next/link";
import { Columns3, List } from "lucide-react";
import type { Perfil } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { diasDesde, formatarMoeda, mascararCpf } from "@/lib/format";
import { PAINEIS } from "@/lib/paineis";
import { listarPreCadastros, quadroPreCadastros } from "@/modules/precadastros/precadastros.service";
import { listarSituacoes } from "@/modules/workflow/workflow.service";
import { opcoesEmpreendimentos } from "@/modules/empreendimentos/empreendimentos.service";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { QuadroKanban } from "@/components/shared/QuadroKanban";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { planificar } from "@/components/leads/ListaLeads";
import { FiltroSimples } from "@/components/shared/FiltroSimples";

/** Pré-cadastros em lista ou kanban (modo pela rota). */
export async function ListaPreCadastros({ perfil, searchParams, modo }: { perfil: Perfil; searchParams: Record<string, string | string[] | undefined>; modo: "lista" | "kanban" }) {
  const ctx = await exigirContexto(perfil);
  const base = PAINEIS[perfil].rota;
  const filtro = planificar(searchParams);
  const [situacoes, emps] = await Promise.all([listarSituacoes(ctx, "PRECADASTRO"), opcoesEmpreendimentos(ctx)]);
  const qs = new URLSearchParams(Object.entries(filtro).filter(([k, v]) => v && k !== "pagina") as [string, string][]).toString();

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Pré-cadastros</h1>
          <p className="text-sm text-muted-foreground">Análise de crédito. Para criar, abra o lead e use “Criar pré-cadastro”.</p>
        </div>
        <Button variant="outline" asChild>
          {modo === "lista" ? (
            <Link href={`${base}/pre-cadastros/kanban${qs ? `?${qs}` : ""}`}>
              <Columns3 /> Kanban
            </Link>
          ) : (
            <Link href={`${base}/pre-cadastros${qs ? `?${qs}` : ""}`}>
              <List /> Lista
            </Link>
          )}
        </Button>
      </div>
      <FiltroSimples
        situacoes={modo === "lista" ? situacoes.map((s) => ({ id: s.id, nome: s.nome })) : undefined}
        empreendimentos={emps}
        placeholder="Cliente, CPF ou telefone"
      />
      {modo === "lista" ? <Tabela ctx={ctx} base={base} filtro={filtro} /> : <Quadro ctx={ctx} base={base} perfil={perfil} filtro={filtro} />}
    </div>
  );
}

async function Tabela({ ctx, base, filtro }: { ctx: Awaited<ReturnType<typeof exigirContexto>>; base: string; filtro: Record<string, string | undefined> }) {
  const r = await listarPreCadastros(ctx, filtro);
  return (
    <Card className="py-0">
      <CardContent className="overflow-x-auto px-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead>Empreendimento</TableHead>
              <TableHead className="text-right">Renda</TableHead>
              <TableHead>Correspondente</TableHead>
              <TableHead>Corretor</TableHead>
              <TableHead>Situação</TableHead>
              <TableHead className="text-right">Dias</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {r.itens.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                  Nenhum pré-cadastro encontrado.
                </TableCell>
              </TableRow>
            )}
            {r.itens.map((p) => (
              <TableRow key={p.id}>
                <TableCell>
                  <Link href={`${base}/pre-cadastros/${p.id}`} className="font-medium hover:underline">
                    {p.pessoa.nome}
                  </Link>
                  <p className="text-xs text-muted-foreground">CPF {mascararCpf(p.pessoa.cpf)}</p>
                </TableCell>
                <TableCell>{p.empreendimento.nome}</TableCell>
                <TableCell className="text-right tabular-nums">{formatarMoeda(p.rendaComprovada)}</TableCell>
                <TableCell className="text-muted-foreground">{p.correspondente?.razaoSocial ?? "—"}</TableCell>
                <TableCell className="text-muted-foreground">{p.corretor.nome}</TableCell>
                <TableCell>
                  <StatusBadge nome={p.situacao.nome} cor={p.situacao.cor} />
                </TableCell>
                <TableCell className="text-right text-muted-foreground">{diasDesde(p.criadoEm)}d</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="px-4 py-2 text-sm text-muted-foreground" data-testid="total-registros">
          {r.total} registro{r.total === 1 ? "" : "s"}
        </p>
      </CardContent>
    </Card>
  );
}

async function Quadro({ ctx, base, perfil, filtro }: { ctx: Awaited<ReturnType<typeof exigirContexto>>; base: string; perfil: Perfil; filtro: Record<string, string | undefined> }) {
  const colunas = await quadroPreCadastros(ctx, filtro);
  return (
    <QuadroKanban
      perfil={perfil}
      base={base}
      rota="pre-cadastros"
      entidade="PreCadastro"
      colunas={colunas.map((c) => ({
        id: c.situacao.id,
        nome: c.situacao.nome,
        cor: c.situacao.cor,
        cancela: c.situacao.cancela,
        total: c.total,
        itens: c.itens.map((p) => ({
          id: p.id,
          titulo: p.pessoa.nome,
          linhas: [p.empreendimento.nome, p.correspondente?.razaoSocial ?? "sem correspondente"],
          indicador: formatarMoeda(p.rendaComprovada),
          responsavel: p.corretor.nome,
          dias: diasDesde(p.criadoEm),
        })),
      }))}
    />
  );
}
