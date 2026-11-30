import "server-only";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apenasDigitos, validarCnpj } from "@/lib/format";
import { ErroNegocio } from "@/lib/result";
import type { Contexto } from "@/lib/scope";
import { registrarDiferencas, registrarHistorico } from "@/modules/historico/historico.service";

export const imobiliariaSchema = z.object({
  razaoSocial: z.string().trim().min(2, "Informe a razão social."),
  nomeFantasia: z.string().trim().min(2, "Informe o nome fantasia."),
  cnpj: z
    .string()
    .transform(apenasDigitos)
    .refine(validarCnpj, "CNPJ inválido."),
  creci: z.string().trim().optional().nullable(),
  email: z.string().trim().email("E-mail inválido.").optional().or(z.literal("")).nullable(),
  telefone: z.string().transform(apenasDigitos).optional().nullable(),
  ativa: z.boolean().default(true),
});

export async function listarImobiliarias(ctx: Contexto) {
  const where = ctx.perfil === "GESTOR" ? { empresaId: ctx.empresaId } : { empresaId: ctx.empresaId, id: ctx.imobiliariaId ?? "__sem__" };
  return prisma.imobiliaria.findMany({
    where,
    orderBy: { nomeFantasia: "asc" },
    include: { _count: { select: { usuarios: true, leads: true } } },
  });
}

export async function salvarImobiliaria(ctx: Contexto, id: string | null, dados: unknown) {
  if (ctx.perfil !== "GESTOR") throw new ErroNegocio("Somente o gestor cadastra imobiliárias.");
  const d = imobiliariaSchema.parse(dados);
  const dup = await prisma.imobiliaria.findFirst({ where: { empresaId: ctx.empresaId, cnpj: d.cnpj, NOT: id ? { id } : undefined } });
  if (dup) throw new ErroNegocio("Já existe uma imobiliária com este CNPJ.");
  const data = { ...d, email: d.email || null, telefone: d.telefone || null, creci: d.creci || null };
  return prisma.$transaction(async (tx) => {
    if (!id) {
      const nova = await tx.imobiliaria.create({ data: { ...data, empresaId: ctx.empresaId } });
      await registrarHistorico(tx, ctx, "Imobiliaria", nova.id, "criada", null, nova.nomeFantasia);
      return nova;
    }
    const atual = await tx.imobiliaria.findFirst({ where: { id, empresaId: ctx.empresaId } });
    if (!atual) throw new ErroNegocio("Imobiliária não encontrada.");
    await registrarDiferencas(tx, ctx, "Imobiliaria", id, atual, data);
    return tx.imobiliaria.update({ where: { id }, data });
  });
}
