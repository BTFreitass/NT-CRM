import { ListaLeads } from "@/components/leads/ListaLeads";

export const metadata = { title: "Leads" };

export default async function Page({ searchParams }: PageProps<"/corretor/leads">) {
  return <ListaLeads perfil="CORRETOR" searchParams={await searchParams} />;
}
