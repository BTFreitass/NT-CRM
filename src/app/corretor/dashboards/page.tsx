import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { obterDashboardsExecutivos } from "@/modules/dashboard/dashboards.executivos.service";
import { DashboardsExecutivos } from "@/components/dashboard/DashboardsExecutivos";

export const metadata: Metadata = { title: "Meu Desempenho · Corretor" };

export default async function CorretorDashboardsPage() {
  const ctx = await exigirContexto("CORRETOR");
  const dados = await obterDashboardsExecutivos(ctx);
  return <DashboardsExecutivos base="/corretor" dados={dados} />;
}
