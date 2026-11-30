import "server-only";
import type { Tx } from "@/lib/prisma";
import type { Contexto } from "@/lib/scope";
import { PAINEIS } from "@/lib/paineis";
import { registrarHistorico } from "@/modules/historico/historico.service";
import { notificar } from "@/modules/notificacoes/notificacoes.service";

/**
 * Abre o repasse quando a venda tem financiamento (série FINANCIAMENTO nas parcelas ou
 * valor aprovado no pré-cadastro). Correspondente: o do pré-cadastro ou o associado ao empreendimento.
 */
export async function abrirRepasseDaVenda(tx: Tx, ctx: Contexto, reservaId: string, forcar = false) {
  const existente = await tx.repasse.findUnique({ where: { reservaId } });
  if (existente) return existente;
  const r = await tx.reserva.findUniqueOrThrow({
    where: { id: reservaId },
    include: { parcelas: { where: { serie: "FINANCIAMENTO" } }, preCadastro: true, unidade: { include: { bloco: { include: { etapa: true } } } } },
  });
  const financiado = r.parcelas.reduce((a, p) => a + Number(p.valor), 0) || Number(r.preCadastro?.valorFinanciamento ?? 0);
  if (!financiado && !forcar) return null;
  const inicial = await tx.workflowSituacao.findFirst({ where: { empresaId: ctx.empresaId, processo: "REPASSE", ativa: true }, orderBy: { ordem: "asc" } });
  if (!inicial) return null;
  const correspondenteId =
    r.preCadastro?.correspondenteId ??
    (await tx.correspondente.findFirst({ where: { empresaId: ctx.empresaId, ativo: true, empreendimentos: { some: { empreendimentoId: r.unidade.bloco.etapa.empreendimentoId } } } }))?.id ??
    null;
  const repasse = await tx.repasse.create({
    data: {
      empresaId: ctx.empresaId,
      reservaId,
      correspondenteId,
      situacaoId: inicial.id,
      banco: r.preCadastro?.banco ?? null,
      valorFinanciado: financiado,
      valorSubsidio: r.preCadastro?.subsidio ?? 0,
      valorFgts: r.preCadastro?.fgts ?? 0,
      valorAvaliacao: r.preCadastro?.valorAvaliacao ?? null,
      vencimentoEm: inicial.prazoHoras ? new Date(Date.now() + inicial.prazoHoras * 3_600_000) : null,
    },
  });
  await registrarHistorico(tx, ctx, "Reserva", reservaId, "repasse aberto", null, inicial.nome);
  await registrarHistorico(tx, ctx, "Repasse", repasse.id, "criado", null, inicial.nome);
  if (correspondenteId) {
    const usuarios = await tx.usuario.findMany({ where: { empresaId: ctx.empresaId, correspondenteId, ativo: true }, select: { id: true } });
    for (const u of usuarios) {
      await notificar(tx, { empresaId: ctx.empresaId, usuarioId: u.id, titulo: "Novo repasse", texto: `Unidade ${r.unidade.numero}`, link: `${PAINEIS.CORRESPONDENTE.rota}/repasses/${repasse.id}` });
    }
  }
  return repasse;
}
