import { z } from "zod";
import { apenasDigitos, validarCnpj, validarCpf } from "@/lib/format";

const textoOpcional = z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? null : v), z.string().trim().nullable().optional());
const numeroOpcional = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? null : typeof v === "string" ? v.replace(/\./g, "").replace(",", ".") : v),
  z.coerce.number().min(0).nullable().optional(),
);
const dataOpcional = z.preprocess((v) => (v === "" || v === null ? null : v), z.coerce.date().nullable().optional());

export const ORIGENS = ["Site", "Facebook Ads", "Instagram", "Google", "Portal ZAP", "Indicação", "Plantão", "WhatsApp", "Telefone", "Cadastro manual", "Outro"];
export const ESTADOS_CIVIS = ["Solteiro(a)", "Casado(a)", "União estável", "Divorciado(a)", "Viúvo(a)"];

export const pessoaCampos = {
  tipoPessoa: z.enum(["PF", "PJ"]).default("PF"),
  nome: z.string().trim().min(2, "Informe o nome."),
  razaoSocial: textoOpcional,
  email: z.preprocess((v) => (v === "" ? null : v), z.string().trim().email("E-mail inválido.").nullable().optional()),
  telefone: z
    .string()
    .transform(apenasDigitos)
    .refine((v) => v.length >= 10 && v.length <= 13, "Telefone com DDD (10 ou 11 dígitos)."),
  cpf: z.preprocess(
    (v) => (typeof v === "string" ? apenasDigitos(v) || null : v),
    z.string().refine(validarCpf, "CPF inválido.").nullable().optional(),
  ),
  cnpj: z.preprocess(
    (v) => (typeof v === "string" ? apenasDigitos(v) || null : v),
    z.string().refine(validarCnpj, "CNPJ inválido.").nullable().optional(),
  ),
  rendaFamiliar: numeroOpcional,
  estadoCivil: textoOpcional,
  profissao: textoOpcional,
  nascimento: dataOpcional,
  cep: z.preprocess((v) => (typeof v === "string" ? apenasDigitos(v) || null : v), z.string().length(8, "CEP com 8 dígitos.").nullable().optional()),
  endereco: textoOpcional,
  numero: textoOpcional,
  bairro: textoOpcional,
  cidade: textoOpcional,
  uf: z.preprocess((v) => (typeof v === "string" ? v.trim().toUpperCase() || null : v), z.string().length(2).nullable().optional()),
};

const tags = z.preprocess(
  (v) => (typeof v === "string" ? v.split(",").map((t) => t.trim()).filter(Boolean) : v),
  z.array(z.string().max(30)).max(15).default([]),
);

export const novoLeadSchema = z.object({
  ...pessoaCampos,
  empreendimentoId: z.string().min(1, "Escolha o empreendimento."),
  origem: z.string().trim().min(2).default("Cadastro manual"),
  midia: textoOpcional,
  pdv: textoOpcional,
  tags,
  corretorId: textoOpcional,
});

/** Lead criado no painel Consórcio: empreendimento opcional. */
export const novoLeadSemEmpreendimentoSchema = novoLeadSchema.extend({ empreendimentoId: textoOpcional });

export const dadosLeadSchema = z.object({
  ...pessoaCampos,
  empreendimentoId: textoOpcional,
  origem: z.string().trim().min(2),
  midia: textoOpcional,
  pdv: textoOpcional,
  tags,
});

export const interacaoSchema = z.object({
  tipo: z.enum(["ANOTACAO", "WHATSAPP", "LIGACAO", "EMAIL", "VISITA", "SMS"]),
  texto: z.string().trim().min(2, "Descreva a interação."),
  anexoUrl: z.preprocess((v) => (v === "" ? null : v), z.string().url("Link do anexo inválido.").nullable().optional()),
});

export const tarefaSchema = z.object({
  titulo: z.string().trim().min(2, "Informe o título."),
  tipo: z.enum(["TAREFA", "VISITA", "LIGACAO", "WHATSAPP", "EMAIL"]).default("TAREFA"),
  dia: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe a data."),
  hora: z.string().regex(/^\d{2}:\d{2}$/, "Informe a hora."),
  prioridade: z.enum(["BAIXA", "MEDIA", "ALTA"]).default("MEDIA"),
  responsavelId: textoOpcional,
});

export const GRUPOS = { novos: "Novos (7 dias)", ativos: "Ativos", finalizados: "Vendas", perdidos: "Perdidos" } as const;

export const filtroLeadsSchema = z.object({
  q: z.string().trim().optional().catch(undefined),
  situacao: z.string().optional().catch(undefined),
  empreendimento: z.string().optional().catch(undefined),
  origem: z.string().optional().catch(undefined),
  corretor: z.string().optional().catch(undefined),
  grupo: z.enum(["novos", "ativos", "finalizados", "perdidos"]).optional().catch(undefined),
  pagina: z.coerce.number().int().min(1).default(1).catch(1),
});

export type FiltroLeads = z.infer<typeof filtroLeadsSchema>;
