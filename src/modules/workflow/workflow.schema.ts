import { z } from "zod";
import { CAMPOS_LEAD } from "./workflow.campos";

export const PROCESSOS = ["LEAD", "PRECADASTRO", "RESERVA", "COMISSAO", "REPASSE", "ATENDIMENTO", "ASSISTENCIA"] as const;

export const situacaoSchema = z
  .object({
    processo: z.enum(PROCESSOS),
    nome: z.string().trim().min(2, "Informe o nome da situação.").max(60),
    cor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Cor inválida."),
    prazoHoras: z.coerce.number().int().min(1).max(8760).nullable().optional(),
    finaliza: z.boolean().default(false),
    cancela: z.boolean().default(false),
    camposObrigatorios: z.array(z.enum(Object.keys(CAMPOS_LEAD) as [string, ...string[]])).default([]),
  })
  .refine((d) => !(d.finaliza && d.cancela), { message: "Uma situação não pode finalizar e cancelar ao mesmo tempo.", path: ["cancela"] });

export type SituacaoInput = z.input<typeof situacaoSchema>;
