import { KanbanLeads } from "@/components/leads/KanbanLeads";

export const metadata = { title: "Kanban de leads · Consórcio" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <KanbanLeads perfil="CONSORCIO" searchParams={await searchParams} />;
}
