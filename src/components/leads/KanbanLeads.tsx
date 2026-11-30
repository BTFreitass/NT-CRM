import Link from "next/link";
import { List, Plus } from "lucide-react";
import type { Perfil } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { diasDesde, formatarTelefone } from "@/lib/format";
import { agoraMs } from "@/lib/datas";
import { PAINEIS } from "@/lib/paineis";
import { opcoesLeads, quadroKanban } from "@/modules/leads/leads.service";
import { podeTransferirLead } from "@/modules/leads/leads.policy";
import { Button } from "@/components/ui/button";
import { FiltrosLeads } from "./FiltrosLeads";
import { planificar } from "./ListaLeads";
import { QuadroKanban } from "@/components/shared/QuadroKanban";

export async function KanbanLeads({ perfil, searchParams }: { perfil: Perfil; searchParams: Record<string, string | string[] | undefined> }) {
  const ctx = await exigirContexto(perfil);
  const base = PAINEIS[perfil].rota;
  const filtro = planificar(searchParams);
  const [{ colunas }, opcoes] = await Promise.all([quadroKanban(ctx, filtro), opcoesLeads(ctx)]);
  const agora = agoraMs();
  const qs = new URLSearchParams(Object.entries(filtro).filter(([k, v]) => v && k !== "pagina") as [string, string][]).toString();

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Andamento dos leads</h1>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={`${base}/leads${qs ? `?${qs}` : ""}`}>
              <List /> Lista
            </Link>
          </Button>
          <Button asChild>
            <Link href={`${base}/leads/novo`}>
              <Plus /> Novo lead
            </Link>
          </Button>
        </div>
      </div>
      <FiltrosLeads opcoes={opcoes} mostrarCorretor={podeTransferirLead(ctx)} mostrarSituacao={false} />
      <QuadroKanban
        perfil={perfil}
        base={base}
        rota="leads"
        entidade="Lead"
        colunas={colunas.map((c) => ({
          id: c.situacao.id,
          nome: c.situacao.nome,
          cor: c.situacao.cor,
          cancela: c.situacao.cancela,
          total: c.total,
          itens: c.leads.map((l) => ({
            id: l.id,
            titulo: l.pessoa.nome,
            linhas: [formatarTelefone(l.pessoa.telefone), l.empreendimento?.nome ?? ""],
            indicador: `${l.score}%`,
            responsavel: l.corretor?.nome ?? null,
            dias: diasDesde(l.criadoEm),
            vencido: !!l.vencimentoEm && l.vencimentoEm.getTime() < agora,
          })),
        }))}
      />
    </div>
  );
}
