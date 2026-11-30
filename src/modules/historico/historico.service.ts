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
export async function registrarDiferencas<T extends Record<string, Valor>>(
  tx: Tx,
  ctx: Pick<Contexto, "empresaId" | "usuarioId">,
  entidade: string,
  entidadeId: string,
  antes: T,
  depois: Partial<T>,
) {
  for (const campo of Object.keys(depois)) {
    const a = texto(antes[campo]);
    const d = texto(depois[campo] as Valor);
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
