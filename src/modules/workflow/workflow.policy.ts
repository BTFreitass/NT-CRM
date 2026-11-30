import type { Contexto } from "@/lib/scope";

export const podeConfigurarWorkflow = (ctx: Contexto) => ctx.perfil === "GESTOR";
