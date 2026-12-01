import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { obterDashboardsExecutivos } from "@/modules/dashboard/dashboards.executivos.service";
import { DashboardsExecutivos } from "@/components/dashboard/DashboardsExecutivos";

export const metadata: Metadata = { title: "Dashboards · Coordenador" };

export default async function CoordenadorDashboardsPage() {
  const ctx = await exigirContexto("COORDENADOR");
  const dados = await obterDashboardsExecutivos(ctx);
  return <DashboardsExecutivos base="/coordenador" dados={dados} />;
}
