import "server-only";
import { prisma } from "@/lib/prisma";
import { escopoLead, type Contexto } from "@/lib/scope";

/** Busca um lead respeitando o escopo. Retorna null se não existir OU se o perfil não puder vê-lo. */
export async function obterLead(ctx: Contexto, id: string) {
  return prisma.lead.findFirst({
    where: { AND: [escopoLead(ctx), { id }] },
    include: {
      pessoa: true,
      situacao: true,
      empreendimento: { select: { id: true, nome: true } },
      corretor: { select: { id: true, nome: true } },
      imobiliaria: { select: { id: true, nomeFantasia: true } },
    },
  });
}

/** IDs dos leads visíveis (uso em testes e contadores simples). */
export async function idsLeadsVisiveis(ctx: Contexto) {
  const leads = await prisma.lead.findMany({ where: escopoLead(ctx), select: { id: true } });
  return leads.map((l) => l.id);
}
