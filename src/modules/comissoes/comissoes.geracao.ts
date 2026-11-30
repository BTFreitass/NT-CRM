import "server-only";
import type { Tx } from "@/lib/prisma";
import type { Contexto } from "@/lib/scope";
import { registrarHistorico } from "@/modules/historico/historico.service";
import { calcularComissoes, escolherRegra } from "./comissoes.regras";

/** Gera as comissões da venda pela regra mais específica (uma vez por reserva). */
export async function gerarComissoesDaVenda(tx: Tx, ctx: Contexto, reservaId: string) {
  if (await tx.comissao.count({ where: { reservaId, estornoDeId: null } })) return [];
  const r = await tx.reserva.findUniqueOrThrow({ where: { id: reservaId }, include: { unidade: { include: { bloco: { include: { etapa: true } } } } } });
  const regras = await tx.comissaoRegra.findMany({ where: { empresaId: ctx.empresaId, ativa: true } });
  const alvo = { empreendimentoId: r.unidade.bloco.etapa.empreendimentoId, imobiliariaId: r.imobiliariaId, corretorId: r.corretorId };
  const regra = escolherRegra(
    regras.map((x) => ({ ...x, percentualImobiliaria: Number(x.percentualImobiliaria), percentualCorretor: Number(x.percentualCorretor) })),
    alvo,
  );
  if (!regra) {
    await registrarHistorico(tx, ctx, "Reserva", reservaId, "comissões", null, "nenhuma regra de comissão se aplica");
    return [];
  }
  const inicial = await tx.workflowSituacao.findFirst({ where: { empresaId: ctx.empresaId, processo: "COMISSAO", ativa: true }, orderBy: { ordem: "asc" } });
  if (!inicial) return [];
  const linhas = calcularComissoes(Number(r.valorTotal), regra, alvo);
  const criadas = [];
  for (const l of linhas) {
    criadas.push(
      await tx.comissao.create({
        data: {
          empresaId: ctx.empresaId,
          reservaId,
          regraId: regra.id,
          situacaoId: inicial.id,
          beneficiario: l.beneficiario,
          imobiliariaId: r.imobiliariaId,
          corretorId: l.beneficiario === "CORRETOR" ? r.corretorId : null,
          percentual: l.percentual,
          valorBase: r.valorTotal,
          valor: l.valor,
        },
      }),
    );
  }
  await registrarHistorico(tx, ctx, "Reserva", reservaId, "comissões geradas", null, linhas.map((l) => `${l.beneficiario === "IMOBILIARIA" ? "imobiliária" : "corretor"} ${l.percentual}%`).join(", "));
  return criadas;
}
