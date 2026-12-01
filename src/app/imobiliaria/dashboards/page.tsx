import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { obterDashboardsExecutivos } from "@/modules/dashboard/dashboards.executivos.service";
import { DashboardsExecutivos } from "@/components/dashboard/DashboardsExecutivos";

export const metadata: Metadata = { title: "Dashboards · Imobiliária" };

export default async function ImobiliariaDashboardsPage() {
  const ctx = await exigirContexto("IMOBILIARIA");
  const dados = await obterDashboardsExecutivos(ctx);
  return <DashboardsExecutivos base="/imobiliaria" dados={dados} />;
}
