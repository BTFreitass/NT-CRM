import { KanbanLeads } from "@/components/leads/KanbanLeads";

export const metadata = { title: "Andamento dos leads" };

export default async function Page({ searchParams }: PageProps<"/gestor/leads/kanban">) {
  return <KanbanLeads perfil="GESTOR" searchParams={await searchParams} />;
}
