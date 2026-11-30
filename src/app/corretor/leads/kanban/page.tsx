import { KanbanLeads } from "@/components/leads/KanbanLeads";

export const metadata = { title: "Andamento dos leads" };

export default async function Page({ searchParams }: PageProps<"/corretor/leads/kanban">) {
  return <KanbanLeads perfil="CORRETOR" searchParams={await searchParams} />;
}
