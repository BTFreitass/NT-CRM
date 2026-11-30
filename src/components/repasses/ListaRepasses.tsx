import Link from "next/link";
import { Columns3, List } from "lucide-react";
import type { Perfil } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { agoraMs } from "@/lib/datas";
import { diasDesde, formatarData, formatarMoeda } from "@/lib/format";
import { PAINEIS } from "@/lib/paineis";
import { listarRepasses, quadroRepasses } from "@/modules/repasses/repasses.service";
import { listarSituacoes } from "@/modules/workflow/workflow.service";
import { opcoesEmpreendimentos } from "@/modules/empreendimentos/empreendimentos.service";
import { BANCOS } from "@/modules/precadastros/precadastros.schema";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { QuadroKanban } from "@/components/shared/QuadroKanban";
import { FiltroSimples } from "@/components/shared/FiltroSimples";
import { planificar } from "@/components/leads/ListaLeads";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Ctx = Awaited<ReturnType<typeof exigirContexto>>;

export async function ListaRepasses({ perfil, searchParams, modo }: { perfil: Perfil; searchParams: Record<string, string | string[] | undefined>; modo: "lista" | "kanban" }) {
  const ctx = await exigirContexto(perfil);
  const base = PAINEIS[perfil].rota;
  const filtro = planificar(searchParams);
  const [situacoes, emps] = await Promise.all([listarSituacoes(ctx, "REPASSE"), opcoesEmpreendimentos(ctx)]);
  const qs = new URLSearchParams(Object.entries(filtro).filter(([, v]) => v) as [string, string][]).toString();
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Repasses</h1>
          <p className="text-sm text-muted-foreground">Do contrato de financiamento até a liberação do recurso. Abertos automaticamente quando a venda é concluída.</p>
        </div>
        <Button variant="outline" asChild>
          {modo === "lista" ? (
            <Link href={`${base}/repasses/kanban${qs ? `?${qs}` : ""}`}>
              <Columns3 /> Kanban
            </Link>
          ) : (
            <Link href={`${base}/repasses${qs ? `?${qs}` : ""}`}>
              <List /> Lista
            </Link>
          )}
        </Button>
      </div>
      <FiltroSimples
        placeholder="Cliente, CPF ou nº do contrato"
        empreendimentos={emps}
        situacoes={modo === "lista" ? situacoes.map((s) => ({ id: s.id, nome: s.nome })) : undefined}
        extras={[{ chave: "banco", rotulo: "Todos os bancos", opcoes: BANCOS.map((b) => ({ id: b, nome: b })) }]}
      />
      {modo === "lista" ? <Tabela ctx={ctx} base={base} filtro={filtro} /> : <Quadro ctx={ctx} base={base} perfil={perfil} filtro={filtro} />}
    </div>
  );
}

async function Tabela({ ctx, base, filtro }: { ctx: Ctx; base: string; filtro: Record<string, string | undefined> }) {
  const r = await listarRepasses(ctx, filtro);
  return (
    <Card className="py-0">
      <CardContent className="overflow-x-auto px-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead>Unidade</TableHead>
              <TableHead>Banco</TableHead>
              <TableHead className="text-right">Financiado</TableHead>
              <TableHead>Previsão</TableHead>
              <TableHead>Situação</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {r.itens.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  Nenhum repasse.
                </TableCell>
              </TableRow>
            )}
            {r.itens.map((x) => (
              <TableRow key={x.id}>
                <TableCell>
                  <Link href={`${base}/repasses/${x.id}`} className="font-medium hover:underline">
                    {x.reserva.pessoa.nome}
                  </Link>
                  <p className="text-xs text-muted-foreground">{x.correspondente?.razaoSocial ?? "sem correspondente"}</p>
                </TableCell>
                <TableCell>
                  {x.reserva.unidade.bloco.nome} · {x.reserva.unidade.numero}
                  <p className="text-xs text-muted-foreground">{x.reserva.unidade.bloco.etapa.empreendimento.nome}</p>
                </TableCell>
                <TableCell>{x.banco ?? "—"}</TableCell>
                <TableCell className="text-right tabular-nums">{formatarMoeda(x.valorFinanciado)}</TableCell>
                <TableCell className="text-muted-foreground">{x.dataLiberacao ? `liberado ${formatarData(x.dataLiberacao)}` : formatarData(x.previsaoLiberacao)}</TableCell>
                <TableCell>
                  <StatusBadge nome={x.situacao.nome} cor={x.situacao.cor} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="px-4 py-2 text-sm text-muted-foreground">
          <span data-testid="total-registros">
            {r.total} registro{r.total === 1 ? "" : "s"}
          </span>{" "}
          · {formatarMoeda(r.valorFinanciado)} financiados
        </p>
      </CardContent>
    </Card>
  );
}

async function Quadro({ ctx, base, perfil, filtro }: { ctx: Ctx; base: string; perfil: Perfil; filtro: Record<string, string | undefined> }) {
  const colunas = await quadroRepasses(ctx, filtro);
  const agora = agoraMs();
  return (
    <QuadroKanban
      perfil={perfil}
      base={base}
      rota="repasses"
      entidade="Repasse"
      colunas={colunas.map((c) => ({
        id: c.situacao.id,
        nome: `${c.situacao.nome}${c.valor ? ` · ${formatarMoeda(c.valor).replace(",00", "")}` : ""}`,
        cor: c.situacao.cor,
        cancela: c.situacao.cancela,
        total: c.total,
        itens: c.itens.map((x) => ({
          id: x.id,
          titulo: x.reserva.pessoa.nome,
          linhas: [`${x.reserva.unidade.bloco.nome} · ${x.reserva.unidade.numero}`, x.banco ?? "banco não definido"],
          indicador: formatarMoeda(x.valorFinanciado),
          responsavel: x.reserva.corretor.nome,
          dias: diasDesde(x.criadoEm),
          vencido: !!x.vencimentoEm && x.vencimentoEm.getTime() < agora && !x.situacao.finaliza,
        })),
      }))}
    />
  );
}
