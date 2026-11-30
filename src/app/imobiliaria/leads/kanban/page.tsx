import { KanbanLeads } from "@/components/leads/KanbanLeads";

export const metadata = { title: "Andamento dos leads" };

export default async function Page({ searchParams }: PageProps<"/imobiliaria/leads/kanban">) {
  return <KanbanLeads perfil="IMOBILIARIA" searchParams={await searchParams} />;
}
