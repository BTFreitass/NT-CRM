import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido."),
  senha: z.string().min(1, "Informe a senha."),
  codigoTotp: z.string().trim().optional(),
});

export const recuperarSchema = z.object({ email: z.string().trim().email("Informe um e-mail válido.") });

export const redefinirSchema = z
  .object({
    token: z.string().min(10),
    senha: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres."),
    confirmacao: z.string(),
  })
  .refine((d) => d.senha === d.confirmacao, { message: "As senhas não conferem.", path: ["confirmacao"] });
