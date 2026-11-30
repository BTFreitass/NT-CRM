import { z } from "zod";

const decimal = z.coerce.number().positive("Informe um valor maior que zero.");
const decimalOpcional = z.preprocess((v) => (v === "" || v === null ? undefined : v), z.coerce.number().positive().optional());

export const empreendimentoSchema = z.object({
  nome: z.string().trim().min(2, "Informe o nome."),
  cidade: z.string().trim().min(2, "Informe a cidade."),
  uf: z.string().trim().length(2, "UF com 2 letras.").transform((v) => v.toUpperCase()),
  endereco: z.string().trim().optional().nullable(),
  statusObra: z.string().trim().min(2).default("Lançamento"),
  percentualObra: z.coerce.number().int().min(0).max(100).default(0),
  previsaoEntrega: z.preprocess((v) => (v === "" ? null : v), z.coerce.date().nullable().optional()),
  descricao: z.string().trim().optional().nullable(),
  ativo: z.boolean().default(true),
  imobiliariaIds: z.array(z.string()).default([]),
});

export const nomeOrdemSchema = z.object({ nome: z.string().trim().min(1, "Informe o nome.").max(60) });

export const loteSchema = z
  .object({
    blocoId: z.string().min(1),
    inicio: z.coerce.number().int().min(0),
    fim: z.coerce.number().int().min(0),
    prefixo: z.string().max(20).default(""),
    digitos: z.coerce.number().int().min(1).max(5).default(2),
    tipologia: z.string().trim().min(2, "Informe a tipologia."),
    andar: z.preprocess((v) => (v === "" || v === null ? undefined : v), z.coerce.number().int().optional()),
    areaPrivativa: decimal,
    areaTotal: decimal,
    areaTerreno: decimalOpcional,
  })
  .refine((d) => d.fim >= d.inicio, { message: "O número final deve ser maior ou igual ao inicial.", path: ["fim"] })
  .refine((d) => d.fim - d.inicio < 500, { message: "No máximo 500 unidades por lote.", path: ["fim"] });

export const unidadeSchema = z.object({
  tipologia: z.string().trim().min(2),
  andar: z.preprocess((v) => (v === "" || v === null ? undefined : v), z.coerce.number().int().optional()),
  areaPrivativa: decimal,
  areaTotal: decimal,
  areaTerreno: decimalOpcional,
});

export const filtroEspelhoSchema = z.object({
  empreendimento: z.string().optional(),
  etapa: z.string().optional(),
  bloco: z.string().optional(),
  numero: z.string().optional(),
  situacao: z.enum(["DISPONIVEL", "RESERVADA", "VENDIDA", "EM_PROCESSO", "BLOQUEADA"]).optional().catch(undefined),
});

export type FiltroEspelho = z.infer<typeof filtroEspelhoSchema>;
