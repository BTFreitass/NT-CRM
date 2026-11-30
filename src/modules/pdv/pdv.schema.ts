import { z } from "zod";
import { validarCpf } from "@/lib/format";

const digitos = (v: unknown) => (typeof v === "string" ? v.replace(/\D/g, "") : v);
const opcional = z.preprocess((v) => (v === "" || v === undefined ? null : v), z.string().nullable());

export const checkInSchema = z.object({
  corretorId: z.string().min(1, "Selecione o corretor."),
  empreendimentoId: opcional,
  observacoes: z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? null : v), z.string().trim().max(250).nullable().optional()),
});

export const visitantePdvSchema = z.object({
  nome: z.string().trim().min(2, "Informe o nome do visitante."),
  telefone: z.preprocess(digitos, z.string().min(10, "Informe o telefone com DDD.").max(11)),
  email: z.preprocess((v) => (v === "" ? null : v), z.string().trim().email("E-mail inválido.").nullable().optional()),
  cpf: z.preprocess(
    (v) => {
      const d = digitos(v);
      return d === "" ? null : d;
    },
    z
      .string()
      .refine((v) => validarCpf(v), "CPF inválido.")
      .nullable()
      .optional(),
  ),
  empreendimentoId: z.string().min(1, "Selecione o empreendimento de interesse."),
  corretorId: opcional,
  observacoes: z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? null : v), z.string().trim().max(500).nullable().optional()),
});
