import "server-only";
import { prisma } from "@/lib/prisma";
import { ErroNegocio } from "@/lib/result";
import { escopoLead, escopoTarefa, escopoUsuario, type Contexto } from "@/lib/scope";
import { dataHoraSP } from "@/lib/datas";
import { registrarHistorico } from "@/modules/historico/historico.service";
import { notificar } from "@/modules/notificacoes/notificacoes.service";
import { tarefaSchema } from "@/modules/leads/leads.schema";

const incluir = {
  lead: { select: { id: true, pessoa: { select: { nome: true, telefone: true } } } },
  responsavel: { select: { nome: true } },
} as const;

export async function listarTarefasPeriodo(ctx: Contexto, inicio: Date, fim: Date) {
  return prisma.tarefa.findMany({
    where: { AND: [escopoTarefa(ctx), { dataHora: { gte: inicio, lt: fim } }] },
    include: incluir,
    orderBy: { dataHora: "asc" },
  });
}

export async function listarTarefasAtrasadas(ctx: Contexto, agora = new Date()) {
  return prisma.tarefa.findMany({
    where: { AND: [escopoTarefa(ctx), { concluida: false, dataHora: { lt: agora } }] },
    include: incluir,
    orderBy: { dataHora: "asc" },
    take: 50,
  });
}

export async function criarTarefa(ctx: Contexto, leadId: string | null, dados: unknown) {
  const d = tarefaSchema.parse(dados);
  let responsavelId = ctx.usuarioId;
  if (d.responsavelId && d.responsavelId !== ctx.usuarioId) {
    const ok = await prisma.usuario.findFirst({ where: { ...escopoUsuario(ctx), id: d.responsavelId, ativo: true } });
    if (!ok) throw new ErroNegocio("Responsável inválido.");
    responsavelId = d.responsavelId;
  }
  return prisma.$transaction(async (tx) => {
    if (leadId) {
      const lead = await tx.lead.findFirst({ where: { AND: [escopoLead(ctx), { id: leadId }] } });
      if (!lead) throw new ErroNegocio("Lead não encontrado ou sem permissão.");
    }
    const t = await tx.tarefa.create({
      data: {
        empresaId: ctx.empresaId,
        leadId,
        titulo: d.titulo,
        tipo: d.tipo,
        dataHora: dataHoraSP(d.dia, d.hora),
        prioridade: d.prioridade,
        responsavelId,
      },
    });
    if (leadId) await registrarHistorico(tx, ctx, "Lead", leadId, d.tipo === "VISITA" ? "visita agendada" : "tarefa criada", null, `${d.titulo} (${d.dia.split("-").reverse().join("/")} ${d.hora})`);
    if (responsavelId !== ctx.usuarioId) {
      await notificar(tx, { empresaId: ctx.empresaId, usuarioId: responsavelId, titulo: "Nova tarefa para você", texto: d.titulo });
    }
    return t;
  });
}

export async function concluirTarefa(ctx: Contexto, id: string, concluida: boolean) {
  const t = await prisma.tarefa.findFirst({ where: { AND: [escopoTarefa(ctx), { id }] } });
  if (!t) throw new ErroNegocio("Tarefa não encontrada ou sem permissão.");
  await prisma.$transaction(async (tx) => {
    await tx.tarefa.update({ where: { id }, data: { concluida } });
    if (t.leadId) await registrarHistorico(tx, ctx, "Lead", t.leadId, "tarefa", t.titulo, concluida ? "concluída" : "reaberta");
  });
}
