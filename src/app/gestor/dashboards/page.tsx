import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { obterDashboardsExecutivos } from "@/modules/dashboard/dashboards.executivos.service";
import { DashboardsExecutivos } from "@/components/dashboard/DashboardsExecutivos";

export const metadata: Metadata = { title: "Dashboards Executivos" };

export default async function GestorDashboardsPage() {
  const ctx = await exigirContexto("GESTOR");
  const dados = await obterDashboardsExecutivos(ctx);
  return <DashboardsExecutivos base="/gestor" dados={dados} />;
}
