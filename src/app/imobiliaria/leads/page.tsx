import { ListaLeads } from "@/components/leads/ListaLeads";

export const metadata = { title: "Leads" };

export default async function Page({ searchParams }: PageProps<"/imobiliaria/leads">) {
  return <ListaLeads perfil="IMOBILIARIA" searchParams={await searchParams} />;
}
