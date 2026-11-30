import { z } from "zod";

const opcional = z.preprocess((v) => (v === "" || v === undefined ? null : v), z.string().nullable());

export const filaDistribuicaoSchema = z.object({
  nome: z.string().trim().min(2, "Informe o nome da fila."),
  empreendimentoId: opcional,
  imobiliariaId: opcional,
  origem: z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? null : v), z.string().trim().max(80).nullable().optional()),
  ativa: z.boolean().default(true),
  prioridade: z.coerce.number().int().min(0).max(999).default(0),
  corretorIds: z.array(z.string().min(1)).default([]),
});

export type DadosFilaDistribuicao = z.infer<typeof filaDistribuicaoSchema>;
