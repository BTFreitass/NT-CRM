import "server-only";
import { prisma, type Tx } from "@/lib/prisma";
import type { Contexto } from "@/lib/scope";

type Valor = string | number | boolean | Date | null | undefined | { toString(): string };

function texto(v: Valor): string | null {
  if (v === null || v === undefined || v === "") return null;
  if (v instanceof Date) return v.toISOString();
  return String(v);
}

/** Grava uma linha de histórico (use dentro da mesma transação da mudança). */
export async function registrarHistorico(
  tx: Tx,
  ctx: Pick<Contexto, "empresaId" | "usuarioId">,
  entidade: string,
  entidadeId: string,
  campo: string,
  antes: Valor,
  depois: Valor,
) {
  await tx.historico.create({
    data: { empresaId: ctx.empresaId, entidade, entidadeId, campo, antes: texto(antes), depois: texto(depois), usuarioId: ctx.usuarioId },
  });
}

/** Compara dois objetos e grava uma linha por campo alterado. */
export async function registrarDiferencas(
  tx: Tx,
  ctx: Pick<Contexto, "empresaId" | "usuarioId">,
  entidade: string,
  entidadeId: string,
  antes: object,
  depois: object,
) {
  const a0 = antes as Record<string, Valor>;
  const d0 = depois as Record<string, Valor>;
  for (const campo of Object.keys(d0)) {
    const a = texto(a0[campo]);
    const d = texto(d0[campo]);
    if (a !== d) await registrarHistorico(tx, ctx, entidade, entidadeId, campo, a, d);
  }
}

export async function listarHistorico(ctx: Contexto, entidade: string, entidadeId: string) {
  return prisma.historico.findMany({
    where: { empresaId: ctx.empresaId, entidade, entidadeId },
    include: { usuario: { select: { nome: true } } },
    orderBy: { criadoEm: "desc" },
    take: 200,
  });
}
