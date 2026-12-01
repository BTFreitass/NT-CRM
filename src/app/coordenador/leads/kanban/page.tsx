import { KanbanLeads } from "@/components/leads/KanbanLeads";

export const metadata = { title: "Andamento dos leads" };

export default async function Page({ searchParams }: PageProps<"/coordenador/leads/kanban">) {
  return <KanbanLeads perfil="COORDENADOR" searchParams={await searchParams} />;
}
