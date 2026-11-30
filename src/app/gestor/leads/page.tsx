import { ListaLeads } from "@/components/leads/ListaLeads";

export const metadata = { title: "Leads" };

export default async function Page({ searchParams }: PageProps<"/gestor/leads">) {
  return <ListaLeads perfil="GESTOR" searchParams={await searchParams} />;
}
