"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { executar, type Resultado } from "@/lib/result";

/**
 * Aceite online de proposta comercial pelo comprador (página pública /proposta/[id]).
 * Grava auditoria no Histórico e notifica o corretor e os gestores da empresa.
 */
export async function aceitarPropostaOnlineAction(
  reservaId: string,
  nomeConfirmacao: string,
  observacao?: string,
): Promise<Resultado<{ aceitoEm: string }>> {
  return executar(async () => {
    const nomeLimpo = nomeConfirmacao.trim();
    if (nomeLimpo.length < 3) {
      throw new Error("Informe seu nome completo para confirmar o aceite.");
    }

    const reserva = await prisma.reserva.findUnique({
      where: { id: reservaId },
      include: {
        pessoa: { select: { nome: true } },
        unidade: { include: { bloco: { include: { etapa: { include: { empreendimento: { select: { nome: true } } } } } } } },
      },
    });
    if (!reserva) throw new Error("Proposta não encontrada.");

    const jaAceita = await prisma.historico.findFirst({
      where: {
        empresaId: reserva.empresaId,
        entidade: "Reserva",
        entidadeId: reserva.id,
        campo: "aceite_online",
      },
      orderBy: { criadoEm: "desc" },
    });
    if (jaAceita) {
      return { aceitoEm: jaAceita.criadoEm.toISOString() };
    }

    const detalhe = observacao?.trim()
      ? `Aceita online por ${nomeLimpo} · Obs.: ${observacao.trim().slice(0, 300)}`
      : `Aceita online por ${nomeLimpo}`;

    const hist = await prisma.historico.create({
      data: {
        empresaId: reserva.empresaId,
        entidade: "Reserva",
        entidadeId: reserva.id,
        campo: "aceite_online",
        depois: detalhe,
      },
    });

    const gestores = await prisma.usuario.findMany({
      where: {
        empresaId: reserva.empresaId,
        ativo: true,
        perfis: { some: { perfil: "GESTOR" } },
      },
      select: { id: true },
    });
    const destinatarios = new Set<string>([reserva.corretorId, ...gestores.map((g) => g.id)]);
    const empNome = reserva.unidade.bloco.etapa.empreendimento.nome;

    await prisma.notificacao.createMany({
      data: Array.from(destinatarios).map((usuarioId) => ({
        empresaId: reserva.empresaId,
        usuarioId,
        titulo: `Proposta aceita online! · ${reserva.pessoa.nome}`,
        texto: `${nomeLimpo} aceitou a proposta de ${empNome} (${reserva.unidade.bloco.nome} · Un. ${reserva.unidade.numero}).`,
        link: `/gestor/reservas/${reserva.id}`,
      })),
    });

    revalidatePath(`/proposta/${reserva.id}`);
    return { aceitoEm: hist.criadoEm.toISOString() };
  });
}
