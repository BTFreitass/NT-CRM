import type { Contexto } from "@/lib/scope";

export const podeCriarLead = (ctx: Contexto) => ["GESTOR", "IMOBILIARIA", "CORRETOR"].includes(ctx.perfil);
export const podeTransferirLead = (ctx: Contexto) => ctx.perfil === "GESTOR" || ctx.perfil === "IMOBILIARIA";
/** Gestor e imobiliária escolhem o corretor ao criar; o corretor cria para si. */
export const escolheCorretorAoCriar = podeTransferirLead;
