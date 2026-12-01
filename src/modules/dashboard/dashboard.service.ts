import "server-only";
import { prisma } from "@/lib/prisma";
import { escopoLead, escopoUsuario, type Contexto } from "@/lib/scope";
import { diaSP, intervalo } from "@/lib/datas";
import { whereLeads, listarLeads } from "@/modules/leads/leads.service";
import { listarTarefasAtrasadas, listarTarefasPeriodo } from "@/modules/tarefas/tarefas.service";
import { listarEmpreendimentos } from "@/modules/empreendimentos/empreendimentos.service";
import { listarSituacoes } from "@/modules/workflow/workflow.service";

export type Contador = { chave: string; rotulo: string; valor: number; filtro: Record<string, string> };

/**
 * Contadores do bloco "Leads". Cada um usa exatamente o mesmo filtro da lista
 * (whereLeads), então o número sempre bate com a lista filtrada pelo link.
 */
export async function contadoresLeads(ctx: Contexto): Promise<Contador[]> {
  const situacoes = await listarSituacoes(ctx, "LEAD");
  const porNome = (n: string) => situacoes.find((s) => s.nome.toLowerCase() === n.toLowerCase());
  const definicoes: { chave: string; rotulo: string; filtro: Record<string, string> }[] = [
    { chave: "novos", rotulo: "Novos (7 dias)", filtro: { grupo: "novos" } },
    { chave: "ativos", rotulo: "Ativos", filtro: { grupo: "ativos" } },
  ];
  const emAtendimento = porNome("Em atendimento");
  if (emAtendimento) definicoes.push({ chave: "atendimento", rotulo: "Em atendimento", filtro: { situacao: emAtendimento.id } });
  const comReserva = porNome("Com reserva");
  if (comReserva) definicoes.push({ chave: "reserva", rotulo: "Com reserva", filtro: { situacao: comReserva.id } });

  return Promise.all(
    definicoes.map(async (d) => ({ ...d, valor: await prisma.lead.count({ where: whereLeads(ctx, d.filtro) }) })),
  );
}

export async function ultimosLeads(ctx: Contexto, quantidade = 10) {
  const r = await listarLeads(ctx, {});
  return r.itens.slice(0, quantidade);
}

export async function tarefasDoPainel(ctx: Contexto) {
  const hoje = intervalo("dia", diaSP());
  const [deHoje, atrasadas] = await Promise.all([listarTarefasPeriodo(ctx, hoje.inicio, hoje.fim), listarTarefasAtrasadas(ctx)]);
  return { deHoje, atrasadas: atrasadas.filter((t) => t.dataHora < hoje.inicio) };
}

/** Ranking de corretores do escopo: leads, visitas registradas e vendas. */
export async function rankingCorretores(ctx: Contexto) {
  const corretores = await prisma.usuario.findMany({
    where: { ...escopoUsuario(ctx), perfis: { some: { perfil: "CORRETOR" } }, ativo: true },
    select: { id: true, nome: true, imobiliaria: { select: { nomeFantasia: true } } },
  });
  const linhas = await Promise.all(
    corretores.map(async (c) => {
      const base = { AND: [escopoLead(ctx), { corretorId: c.id }] };
      const [leads, visitas, vendas] = await Promise.all([
        prisma.lead.count({ where: base }),
        prisma.interacao.count({ where: { empresaId: ctx.empresaId, tipo: "VISITA", lead: base } }),
        prisma.lead.count({ where: { AND: [base, { situacao: { finaliza: true } }] } }),
      ]);
      return { id: c.id, nome: c.nome, imobiliaria: c.imobiliaria?.nomeFantasia ?? null, leads, visitas, vendas };
    }),
  );
  return linhas.sort((a, b) => b.vendas - a.vendas || b.visitas - a.visitas || b.leads - a.leads);
}

export async function cardsEmpreendimentos(ctx: Contexto) {
  return listarEmpreendimentos(ctx);
}

/** Leads ativos sem interação há mais de `horas` (padrão 48h) — radar anti-perda de vendas. */
export async function leadsEsfriando(ctx: Contexto, horas = 48, limite = 6) {
  const corte = new Date(Date.now() - horas * 3_600_000);
  const candidatos = await prisma.lead.findMany({
    where: {
      AND: [
        escopoLead(ctx),
        { situacao: { finaliza: false, cancela: false } },
        { criadoEm: { lte: corte } },
      ],
    },
    select: {
      id: true,
      criadoEm: true,
      pessoa: { select: { nome: true, telefone: true } },
      empreendimento: { select: { nome: true } },
      corretor: { select: { nome: true } },
      situacao: { select: { nome: true, cor: true } },
      interacoes: {
        select: { criadoEm: true },
        orderBy: { criadoEm: "desc" },
        take: 1,
      },
    },
    orderBy: { atualizadoEm: "asc" },
    take: 40,
  });

  const agora = Date.now();
  return candidatos
    .map((l) => {
      const ultimaAtividade = l.interacoes[0]?.criadoEm ?? l.criadoEm;
      const horasSemContato = Math.floor((agora - ultimaAtividade.getTime()) / 3_600_000);
      return {
        id: l.id,
        nome: l.pessoa.nome,
        telefone: l.pessoa.telefone,
        empreendimento: l.empreendimento?.nome ?? null,
        corretor: l.corretor?.nome ?? null,
        situacao: l.situacao,
        horasSemContato,
        diasSemContato: Math.floor(horasSemContato / 24),
      };
    })
    .filter((l) => l.horasSemContato >= horas)
    .sort((a, b) => b.horasSemContato - a.horasSemContato)
    .slice(0, limite);
}
