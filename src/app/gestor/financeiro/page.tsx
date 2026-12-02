import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarFinanceiro } from "@/modules/operacional/operacional.service";
import { PainelFinanceiro } from "@/components/operacional/PainelFinanceiro";

export const metadata: Metadata = { title: "Financeiro Interno" };

export default async function GestorFinanceiroPage() {
  const ctx = await exigirContexto("GESTOR");
  const { resumo, itens } = await listarFinanceiro(ctx);
  return (
    <PainelFinanceiro
      resumo={resumo}
      itens={itens.map((i) => ({
        id: i.id,
        tipo: i.tipo,
        categoria: i.categoria,
        descricao: i.descricao,
        valor: Number(i.valor),
        vencimento: i.vencimento.toISOString(),
        pagoEm: i.pagoEm ? i.pagoEm.toISOString() : null,
        status: i.status,
        contaBancaria: i.contaBancaria,
      }))}
    />
  );
}
