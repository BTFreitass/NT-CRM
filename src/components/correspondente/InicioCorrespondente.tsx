import Link from "next/link";
import type { Perfil } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { diasDesde, formatarMoeda } from "@/lib/format";
import { PAINEIS } from "@/lib/paineis";
import { painelCorrespondente } from "@/modules/correspondentes/correspondentes.service";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Simulador } from "./Simulador";

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const rotuloMes = (m: string) => (m === "sem previsão" ? m : `${MESES[Number(m.slice(5, 7)) - 1]}/${m.slice(2, 4)}`);

export async function InicioCorrespondente({ perfil }: { perfil: Perfil }) {
  const ctx = await exigirContexto(perfil);
  const base = PAINEIS[perfil].rota;
  const p = await painelCorrespondente(ctx);
  const maxMes = Math.max(1, ...p.repasses.previsaoPorMes.map((x) => x.valor));
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Olá, {ctx.nome.split(" ")[0]}</h1>
          <p className="text-sm text-muted-foreground">Análise de crédito e repasse</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href={`${base}/pre-cadastros/kanban`}>Pré-cadastros</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={`${base}/repasses/kanban`}>Repasses</Link>
          </Button>
        </div>
      </div>
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label="Indicadores">
        {[
          ["Na fila", String(p.fila.length), "pré-cadastros aguardando você"],
          ["Taxa de aprovação", p.taxaAprovacao === null ? "—" : `${p.taxaAprovacao.toLocaleString("pt-BR")}%`, `${p.aprovados} aprovados · ${p.reprovados} reprovados (90 dias)`],
          ["Tempo médio de análise", p.tempoMedioDias === null ? "—" : `${p.tempoMedioDias.toLocaleString("pt-BR")} dias`, "da criação à decisão"],
          ["Recursos a receber", formatarMoeda(p.repasses.aReceber), `${p.repasses.abertos} repasse(s) em andamento${p.repasses.atrasados ? ` · ${p.repasses.atrasados} atrasado(s)` : ""}`],
        ].map(([r, v, s]) => (
          <Card key={r} className="py-4">
            <CardContent className="px-4">
              <p className="text-xs text-muted-foreground">{r}</p>
              <p className="text-2xl font-semibold tabular-nums">{v}</p>
              <p className="text-xs text-muted-foreground">{s}</p>
            </CardContent>
          </Card>
        ))}
      </section>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Fila de análise</CardTitle>
          </CardHeader>
          <CardContent>
            {p.fila.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum pré-cadastro aguardando.</p>
            ) : (
              <ul className="divide-y">
                {p.fila.map((x) => (
                  <li key={x.id} className="flex flex-wrap items-center gap-3 py-2 text-sm">
                    <Link href={`${base}/pre-cadastros/${x.id}`} className="min-w-40 flex-1 font-medium hover:underline">
                      {x.pessoa.nome}
                      <span className="block text-xs font-normal text-muted-foreground">
                        {x.empreendimento.nome} · {x.corretor.nome}
                      </span>
                    </Link>
                    <span className="tabular-nums">{formatarMoeda(x.rendaComprovada)}</span>
                    <StatusBadge nome={x.situacao.nome} cor={x.situacao.cor} />
                    <span className="w-12 text-right text-xs text-muted-foreground">{diasDesde(x.atualizadoEm)}d</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
        <div className="grid content-start gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pré-cadastros por etapa</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-1.5 text-sm">
                {p.porSituacao.map((s) => (
                  <li key={s.id} className="flex items-center justify-between">
                    <StatusBadge nome={s.nome} cor={s.cor} />
                    <span className="tabular-nums">{s.total}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Previsão de recursos por mês</CardTitle>
            </CardHeader>
            <CardContent>
              {p.repasses.previsaoPorMes.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhum repasse em andamento.</p>
              ) : (
                <ul className="grid gap-2 text-sm" aria-label="Previsão de liberação por mês">
                  {p.repasses.previsaoPorMes.map((m) => (
                    <li key={m.mes} className="grid grid-cols-[4.5rem_1fr_7rem] items-center gap-2">
                      <span className="text-xs text-muted-foreground">{rotuloMes(m.mes)}</span>
                      <span className="h-2.5 rounded bg-muted">
                        <span className="block h-full rounded bg-primary" style={{ width: `${(m.valor / maxMes) * 100}%` }} />
                      </span>
                      <span className="text-right text-xs tabular-nums">{formatarMoeda(m.valor).replace(",00", "")}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Simulador de financiamento</CardTitle>
        </CardHeader>
        <CardContent>
          <Simulador />
        </CardContent>
      </Card>
    </div>
  );
}
