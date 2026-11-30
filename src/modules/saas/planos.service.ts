import "server-only";
import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { ErroNegocio } from "@/lib/result";
import type { Contexto } from "@/lib/scope";
import { registrarHistorico } from "@/modules/historico/historico.service";
import { criarCobrancaAsaas } from "./asaas";
import { deveBloquearPorInadimplencia, obterDefinicaoPlano } from "./planos.regras";

export async function resumoAssinatura(ctx: Contexto) {
  if (ctx.perfil !== "GESTOR") throw new ErroNegocio("Somente o gestor acessa o plano e faturamento.");

  const [empresa, usoUsuarios, usoLeads, usoEmpreendimentos, faturas] = await Promise.all([
    prisma.empresa.findUniqueOrThrow({ where: { id: ctx.empresaId } }),
    prisma.usuario.count({ where: { empresaId: ctx.empresaId, ativo: true } }),
    prisma.lead.count({ where: { empresaId: ctx.empresaId } }),
    prisma.empreendimento.count({ where: { empresaId: ctx.empresaId, ativo: true } }),
    prisma.faturaSaaS.findMany({
      where: { empresaId: ctx.empresaId },
      orderBy: { vencimento: "desc" },
      take: 24,
    }),
  ]);

  const inadimplente = deveBloquearPorInadimplencia(faturas);

  return {
    empresa,
    uso: {
      usuarios: usoUsuarios,
      leads: usoLeads,
      empreendimentos: usoEmpreendimentos,
    },
    faturas,
    inadimplente,
  };
}

/** Altera o plano da empresa, atualiza limites e emite a fatura do ciclo atual (se pago). */
export async function alterarPlanoEmpresa(ctx: Contexto, codigoPlano: string) {
  if (ctx.perfil !== "GESTOR") throw new ErroNegocio("Somente o gestor altera o plano.");
  const plano = obterDefinicaoPlano(codigoPlano);

  const agora = new Date();
  const competencia = `${String(agora.getMonth() + 1).padStart(2, "0")}/${agora.getFullYear()}`;
  const vencimento = new Date(agora.getTime() + 5 * 86_400_000);

  const empresaAtual = await prisma.empresa.findUniqueOrThrow({ where: { id: ctx.empresaId } });
  const gestor = await prisma.usuario.findUnique({ where: { id: ctx.usuarioId }, select: { email: true } });

  const cobranca =
    plano.valorMensal > 0
      ? await criarCobrancaAsaas({
          empresaNome: empresaAtual.nome,
          emailGestor: gestor?.email ?? "financeiro@ntcrm.com.br",
          asaasCustomerIdAtual: empresaAtual.asaasCustomerId,
          descricao: `NT CRM · Plano ${plano.nome} (${competencia})`,
          valor: plano.valorMensal,
          vencimento,
          referenciaExterna: `fat-${randomBytes(4).toString("hex")}`,
        })
      : null;

  await prisma.$transaction(async (tx) => {
    await tx.empresa.update({
      where: { id: ctx.empresaId },
      data: {
        plano: plano.codigo,
        statusAssinatura: plano.codigo === "teste" ? "TRIAL" : "ATIVA",
        limiteUsuarios: plano.limiteUsuarios,
        limiteLeads: plano.limiteLeads,
        limiteEmpreendimentos: plano.limiteEmpreendimentos,
        valorMensal: plano.valorMensal,
        asaasCustomerId: cobranca?.asaasCustomerId ?? empresaAtual.asaasCustomerId,
        bloqueadaMotivo: null,
      },
    });

    if (cobranca && plano.valorMensal > 0) {
      await tx.faturaSaaS.create({
        data: {
          empresaId: ctx.empresaId,
          competencia,
          plano: plano.nome,
          valor: plano.valorMensal,
          vencimento,
          status: "ABERTA",
          asaasPaymentId: cobranca.asaasPaymentId ?? null,
          linkPagamento: cobranca.linkPagamento,
        },
      });
    }

    await registrarHistorico(tx, ctx, "Empresa", ctx.empresaId, "plano", empresaAtual.plano, plano.codigo);
  });
}

/** Registra o pagamento de uma fatura e libera a empresa caso estivesse inadimplente. */
export async function pagarFaturaSaaS(ctx: Contexto, faturaId: string) {
  if (ctx.perfil !== "GESTOR") throw new ErroNegocio("Somente o gestor confirma pagamento de fatura.");
  const fatura = await prisma.faturaSaaS.findFirst({ where: { id: faturaId, empresaId: ctx.empresaId } });
  if (!fatura) throw new ErroNegocio("Fatura não encontrada.");
  if (fatura.status === "PAGA") return;

  await prisma.$transaction(async (tx) => {
    await tx.faturaSaaS.update({
      where: { id: faturaId },
      data: { status: "PAGA", pagoEm: new Date() },
    });

    const restantes = await tx.faturaSaaS.findMany({
      where: { empresaId: ctx.empresaId, status: { in: ["ABERTA", "VENCIDA"] } },
      select: { status: true, vencimento: true },
    });
    if (!deveBloquearPorInadimplencia(restantes)) {
      await tx.empresa.update({
        where: { id: ctx.empresaId },
        data: { statusAssinatura: "ATIVA", bloqueadaMotivo: null },
      });
    }

    await registrarHistorico(tx, ctx, "FaturaSaaS", faturaId, "status", fatura.status, "PAGA");
  });
}

/** Simula verificação de inadimplência (útil para testes ou rotina diária). */
export async function verificarInadimplenciaEmpresa(ctx: Contexto) {
  if (ctx.perfil !== "GESTOR") throw new ErroNegocio("Somente o gestor executa verificação.");
  const faturas = await prisma.faturaSaaS.findMany({ where: { empresaId: ctx.empresaId } });
  const agora = new Date();
  let vencidas = 0;

  await prisma.$transaction(async (tx) => {
    for (const f of faturas) {
      if (f.status === "ABERTA" && f.vencimento < agora) {
        await tx.faturaSaaS.update({ where: { id: f.id }, data: { status: "VENCIDA" } });
        vencidas++;
      }
    }
    const bloquear = deveBloquearPorInadimplencia(faturas, agora);
    await tx.empresa.update({
      where: { id: ctx.empresaId },
      data: bloquear
        ? { statusAssinatura: "INADIMPLENTE", bloqueadaMotivo: "Fatura vencida há mais de 7 dias." }
        : { bloqueadaMotivo: null },
    });
  });

  return { vencidas };
}
