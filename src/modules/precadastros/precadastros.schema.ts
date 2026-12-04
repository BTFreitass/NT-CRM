import { z } from "zod";

const dinheiro = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? undefined : typeof v === "string" ? v.replace(/\./g, "").replace(",", ".") : v),
  z.coerce.number().min(0).max(999_999_999),
);
/** Valor em reais que pode vir vazio do formulário: vazio vale 0. */
const dinheiroOuZero = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? 0 : typeof v === "string" ? v.replace(/\./g, "").replace(",", ".") : v),
  z.coerce.number({ message: "Valor inválido." }).min(0).max(999_999_999),
);
const dinheiroOpcional = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? null : typeof v === "string" ? v.replace(/\./g, "").replace(",", ".") : v),
  z.coerce.number().min(0).max(999_999_999).nullable(),
);
const texto = z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? null : v), z.string().trim().max(2000).nullable().optional());

export const BANCOS = ["Caixa", "Banco do Brasil", "Bradesco", "Itaú", "Santander", "Banese", "Inter", "Consórcio", "Outro"];

export const novoPreCadastroSchema = z.object({
  leadId: z.string().min(1),
  empreendimentoId: z.string().optional(),
  correspondenteId: texto,
  rendaComprovada: dinheiro.refine((v) => v > 0, "Informe a renda comprovada."),
  fgts: dinheiroOuZero,
  entradaDisponivel: dinheiroOuZero,
  banco: texto,
  observacoes: texto,
});

/** Dados que o corretor pode editar. */
export const dadosPreCadastroSchema = z.object({
  correspondenteId: texto,
  rendaComprovada: dinheiro.refine((v) => v > 0, "Informe a renda comprovada."),
  fgts: dinheiroOuZero,
  entradaDisponivel: dinheiroOuZero,
  banco: texto,
  observacoes: texto,
});

/** Parecer do crédito (gestor nesta fase; correspondente na Fase 3). */
export const parecerSchema = z.object({
  valorAvaliacao: dinheiroOpcional,
  valorFinanciamento: dinheiroOpcional,
  subsidio: dinheiroOpcional,
  prazoMeses: z.preprocess((v) => (v === "" || v === null ? null : v), z.coerce.number().int().min(1).max(420).nullable()),
  taxaJuros: z.preprocess((v) => (v === "" || v === null ? null : typeof v === "string" ? v.replace(",", ".") : v), z.coerce.number().min(0).max(100).nullable()),
  parecer: texto,
});

export const filtroPreCadastrosSchema = z.object({
  q: z.string().trim().optional().catch(undefined),
  situacao: z.string().optional().catch(undefined),
  empreendimento: z.string().optional().catch(undefined),
  pagina: z.coerce.number().int().min(1).default(1).catch(1),
});
