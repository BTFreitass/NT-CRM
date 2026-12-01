import type { Contexto } from "@/lib/scope";

export const podeCriarLead = (ctx: Contexto) => ["GESTOR", "COORDENADOR", "IMOBILIARIA", "CORRETOR"].includes(ctx.perfil);
export const podeTransferirLead = (ctx: Contexto) =>
  ctx.perfil === "GESTOR" || ctx.perfil === "COORDENADOR" || ctx.perfil === "IMOBILIARIA";
/** Gestor, coordenador e imobiliária escolhem o corretor ao criar; o corretor cria para si. */
export const escolheCorretorAoCriar = podeTransferirLead;
