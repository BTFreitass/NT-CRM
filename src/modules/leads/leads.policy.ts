import type { Contexto } from "@/lib/scope";

export const podeCriarLead = (ctx: Contexto) =>
  ["GESTOR", "COORDENADOR", "IMOBILIARIA", "CORRETOR", "CONSORCIO"].includes(ctx.perfil);
/** Quem cria o lead para si mesmo (fica como responsável). */
export const criaLeadParaSi = (ctx: Contexto) => ctx.perfil === "CORRETOR" || ctx.perfil === "CONSORCIO";
/** No painel Consórcio o empreendimento é opcional: quem compra cota não escolhe um imóvel específico. */
export const empreendimentoOpcionalNoLead = (ctx: Pick<Contexto, "perfil">) => ctx.perfil === "CONSORCIO";
export const podeTransferirLead = (ctx: Contexto) =>
  ctx.perfil === "GESTOR" || ctx.perfil === "COORDENADOR" || ctx.perfil === "IMOBILIARIA";
/** Gestor, coordenador e imobiliária escolhem o corretor ao criar; o corretor cria para si. */
export const escolheCorretorAoCriar = podeTransferirLead;
