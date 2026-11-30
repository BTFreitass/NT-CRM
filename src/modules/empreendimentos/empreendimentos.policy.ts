import type { Contexto } from "@/lib/scope";

export const podeGerenciarEmpreendimentos = (ctx: Contexto) => ctx.perfil === "GESTOR";
/** Valores comerciais internos não aparecem para PDV/cliente (Fase 2+). */
export const podeVerDadosInternos = (ctx: Contexto) => ctx.perfil !== "PDV" && ctx.perfil !== "CLIENTE";
