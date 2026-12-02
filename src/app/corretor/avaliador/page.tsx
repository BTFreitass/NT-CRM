import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PainelAvaliador } from "@/components/avaliacao/PainelAvaliador";

export const metadata: Metadata = { title: "Avaliador de Imóveis · Corretor" };

export default async function AvaliadorCorretorPage() {
  const ctx = await exigirContexto("CORRETOR");
  const [empresa, avulsos] = await Promise.all([
    prisma.empresa.findUnique({ where: { id: ctx.empresaId }, select: { nome: true } }),
    prisma.imovelAvulso.findMany({
      where: { empresaId: ctx.empresaId, valorVenda: { gt: 0 }, areaUtil: { gt: 0 } },
      select: { titulo: true, bairro: true, cidade: true, areaUtil: true, valorVenda: true },
      take: 100,
    }),
  ]);

  return (
    <PainelAvaliador
      nomeEmpresa={empresa?.nome ?? "NT CRM"}
      carteira={avulsos.map((i) => ({
        titulo: i.titulo,
        bairro: i.bairro,
        cidade: i.cidade,
        areaM2: Number(i.areaUtil ?? 0),
        valor: Number(i.valorVenda ?? 0),
      }))}
    />
  );
}
