import { ListaLeads } from "@/components/leads/ListaLeads";

export const metadata = { title: "Leads" };

export default async function Page({ searchParams }: PageProps<"/coordenador/leads">) {
  return <ListaLeads perfil="COORDENADOR" searchParams={await searchParams} />;
}
