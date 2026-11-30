import { z } from "zod";

const dinheiro = z.preprocess(
  (v) => (typeof v === "string" ? v.replace(/\./g, "").replace(",", ".") : v),
  z.coerce.number().positive("Valor deve ser maior que zero.").max(999_999_999),
);

export const serieSchema = z.object({
  tipo: z.enum(["SINAL", "MENSAL", "INTERMEDIARIA", "CHAVES", "FINANCIAMENTO"]),
  percentual: z.coerce.number().min(0.001, "Percentual da série deve ser maior que zero.").max(100),
  parcelas: z.coerce.number().int().min(1).max(420),
  inicioMeses: z.coerce.number().int().min(0).max(600).default(0),
  intervaloMeses: z.coerce.number().int().min(1).max(60).default(1),
});

export const tabelaSchema = z
  .object({
    empreendimentoId: z.string().min(1, "Escolha o empreendimento."),
    nome: z.string().trim().min(2, "Informe o nome da tabela."),
    vigenciaInicio: z.coerce.date({ message: "Informe o início da vigência." }),
    vigenciaFim: z.preprocess((v) => (v === "" || v === null ? null : v), z.coerce.date().nullable().optional()),
    indexador: z.preprocess((v) => (v === "" ? null : v), z.string().trim().max(20).nullable().optional()),
    descontoMaximo: z.coerce.number().min(0).max(100).default(0),
    ativa: z.boolean().default(true),
    series: z.array(serieSchema).min(1, "Inclua pelo menos uma série na condição de pagamento."),
  })
  .refine((d) => !d.vigenciaFim || d.vigenciaFim >= d.vigenciaInicio, { message: "O fim da vigência é antes do início.", path: ["vigenciaFim"] })
  .refine((d) => Math.abs(d.series.reduce((a, s) => a + s.percentual, 0) - 100) < 0.001, {
    message: "A soma dos percentuais das séries precisa dar 100%.",
    path: ["series"],
  });

export const precosSchema = z.array(z.object({ unidadeId: z.string().min(1), valor: dinheiro })).max(5000);

export const loteSchema = z.object({
  valor: dinheiro,
  tipologia: z.string().optional(),
  blocoId: z.string().optional(),
  somenteSemPreco: z.boolean().default(false),
});

export const reajusteSchema = z.object({
  nome: z.string().trim().min(2),
  vigenciaInicio: z.coerce.date(),
  percentual: z.coerce.number().min(-50).max(100),
});
