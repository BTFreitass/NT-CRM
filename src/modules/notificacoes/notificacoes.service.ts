import "server-only";
import { prisma, type Tx } from "@/lib/prisma";
import type { Contexto } from "@/lib/scope";

export async function listarNotificacoes(ctx: Contexto, limite = 15) {
  const [itens, naoLidas] = await Promise.all([
    prisma.notificacao.findMany({
      where: { empresaId: ctx.empresaId, usuarioId: ctx.usuarioId },
      orderBy: { criadoEm: "desc" },
      take: limite,
    }),
    prisma.notificacao.count({ where: { empresaId: ctx.empresaId, usuarioId: ctx.usuarioId, lida: false } }),
  ]);
  return { itens, naoLidas };
}

export async function marcarTodasComoLidas(ctx: Contexto) {
  await prisma.notificacao.updateMany({
    where: { empresaId: ctx.empresaId, usuarioId: ctx.usuarioId, lida: false },
    data: { lida: true },
  });
}

export async function notificar(
  tx: Tx,
  dados: { empresaId: string; usuarioId: string; titulo: string; texto: string; link?: string },
) {
  await tx.notificacao.create({ data: dados });
}
