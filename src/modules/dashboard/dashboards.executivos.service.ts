import "server-only";
import { prisma } from "@/lib/prisma";
import { escopoLead, escopoReserva, type Contexto } from "@/lib/scope";
import { calcularValorMaximoPorRenda } from "@/modules/match/match.regras";

const MESES_CURTOS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

function chaveMes(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function rotuloMes(chave: string): string {
  const [ano, m] = chave.split("-");
  return `${MESES_CURTOS[Number(m) - 1]}/${ano.slice(2)}`;
}

export async function obterDashboardsExecutivos(ctx: Contexto) {
  const agora = new Date();
  const corte48h = new Date(agora.getTime() - 48 * 3_600_000);
  const inicioMesAtual = new Date(agora.getFullYear(), agora.getMonth(), 1);

  const [leads, reservas, situacoesLead, tabelasAtivas] = await Promise.all([
    prisma.lead.findMany({
      where: escopoLead(ctx),
      select: {
        id: true,
        origem: true,
        criadoEm: true,
        atualizadoEm: true,
        situacaoId: true,
        situacao: { select: { nome: true, cor: true, finaliza: true, cancela: true } },
        empreendimento: { select: { id: true, nome: true } },
        pessoa: { select: { rendaFamiliar: true } },
        reservas: { where: { distratadaEm: null }, select: { valorTotal: true }, take: 1, orderBy: { criadoEm: "desc" } },
      },
    }),
    prisma.reserva.findMany({
      where: { AND: [escopoReserva(ctx), { distratadaEm: null }, { situacao: { cancela: false } }] },
      select: {
        id: true,
        valorTotal: true,
        ativa: true,
        criadoEm: true,
        situacao: { select: { finaliza: true } },
        unidade: {
          select: {
            bloco: { select: { etapa: { select: { empreendimento: { select: { id: true, nome: true } } } } } },
          },
        },
      },
    }),
    prisma.workflowSituacao.findMany({
      where: { empresaId: ctx.empresaId, processo: "LEAD", ativa: true },
      orderBy: { ordem: "asc" },
      select: { id: true, nome: true, cor: true, cancela: true, finaliza: true },
    }),
    prisma.tabelaPreco.findMany({
      where: { empresaId: ctx.empresaId, ativa: true },
      select: {
        empreendimentoId: true,
        itens: { select: { valor: true }, orderBy: { valor: "asc" }, take: 1 },
      },
    }),
  ]);

  const menorPrecoPorEmp = new Map<string, number>();
  for (const t of tabelasAtivas) {
    const val = Number(t.itens[0]?.valor ?? 0);
    if (val > 0) {
      const atual = menorPrecoPorEmp.get(t.empreendimentoId);
      if (!atual || val < atual) menorPrecoPorEmp.set(t.empreendimentoId, val);
    }
  }

  let vgvVendido = 0;
  let qtdVendas = 0;
  let vgvEmNegociacao = 0;
  let qtdNegociacao = 0;

  for (const r of reservas) {
    const val = Number(r.valorTotal);
    if (r.situacao.finaliza) {
      vgvVendido += val;
      qtdVendas += 1;
    } else if (r.ativa) {
      vgvEmNegociacao += val;
      qtdNegociacao += 1;
    }
  }

  const totalLeads = leads.length;
  const leadsNovosMes = leads.filter((l) => l.criadoEm >= inicioMesAtual).length;
  const leadsSemRetorno48h = leads.filter(
    (l) => !l.situacao.finaliza && !l.situacao.cancela && l.atualizadoEm <= corte48h,
  ).length;
  const ticketMedio = qtdVendas > 0 ? Math.round(vgvVendido / qtdVendas) : 0;
  const taxaConversao = totalLeads > 0 ? Number(((qtdVendas / totalLeads) * 100).toFixed(1)) : 0;

  // Evolução últimos 6 meses
  const chaves6Meses: string[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(agora.getFullYear(), agora.getMonth() - i, 1);
    chaves6Meses.push(chaveMes(d));
  }
  const mapaMes = new Map(chaves6Meses.map((k) => [k, { chave: k, rotulo: rotuloMes(k), leads: 0, vendas: 0, vgv: 0 }]));
  for (const l of leads) {
    const item = mapaMes.get(chaveMes(l.criadoEm));
    if (item) item.leads += 1;
  }
  for (const r of reservas) {
    const item = mapaMes.get(chaveMes(r.criadoEm));
    if (item) {
      item.vendas += 1;
      item.vgv += Number(r.valorTotal);
    }
  }
  const evolucaoMensal = Array.from(mapaMes.values());

  // Funil por etapa com quantidade + valor estimado
  const funilMap = new Map(
    situacoesLead.map((s) => [s.id, { id: s.id, nome: s.nome, cor: s.cor, quantidade: 0, valorEstimado: 0 }]),
  );
  for (const l of leads) {
    const etapa = funilMap.get(l.situacaoId);
    if (!etapa) continue;
    etapa.quantidade += 1;
    const valRes = l.reservas[0]?.valorTotal ? Number(l.reservas[0].valorTotal) : 0;
    const valEmp = l.empreendimento?.id ? (menorPrecoPorEmp.get(l.empreendimento.id) ?? 0) : 0;
    const valRenda = l.pessoa.rendaFamiliar ? calcularValorMaximoPorRenda(Number(l.pessoa.rendaFamiliar)) : 0;
    etapa.valorEstimado += valRes || valEmp || valRenda;
  }
  const funil = Array.from(funilMap.values());

  // Origens de leads
  const origensMap = new Map<string, number>();
  for (const l of leads) {
    const key = l.origem || "Outros";
    origensMap.set(key, (origensMap.get(key) ?? 0) + 1);
  }
  const origens = Array.from(origensMap.entries())
    .map(([origem, quantidade]) => ({
      origem,
      quantidade,
      percentual: totalLeads > 0 ? Math.round((quantidade / totalLeads) * 100) : 0,
    }))
    .sort((a, b) => b.quantidade - a.quantidade)
    .slice(0, 6);

  // Por empreendimento
  const empMap = new Map<string, { nome: string; leads: number; reservas: number; vgv: number }>();
  for (const l of leads) {
    if (!l.empreendimento) continue;
    const cur = empMap.get(l.empreendimento.id) ?? { nome: l.empreendimento.nome, leads: 0, reservas: 0, vgv: 0 };
    cur.leads += 1;
    empMap.set(l.empreendimento.id, cur);
  }
  for (const r of reservas) {
    const emp = r.unidade.bloco.etapa.empreendimento;
    const cur = empMap.get(emp.id) ?? { nome: emp.nome, leads: 0, reservas: 0, vgv: 0 };
    cur.reservas += 1;
    cur.vgv += Number(r.valorTotal);
    empMap.set(emp.id, cur);
  }
  const empreendimentos = Array.from(empMap.values()).sort((a, b) => b.vgv - a.vgv || b.leads - a.leads);

  return {
    kpis: {
      vgvVendido,
      qtdVendas,
      vgvEmNegociacao,
      qtdNegociacao,
      ticketMedio,
      taxaConversao,
      totalLeads,
      leadsNovosMes,
      leadsSemRetorno48h,
    },
    evolucaoMensal,
    funil,
    origens,
    empreendimentos,
  };
}
