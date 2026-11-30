import { Agenda } from "@/components/agenda/Agenda";

export const metadata = { title: "Agenda" };

export default async function Page({ searchParams }: PageProps<"/gestor/agenda">) {
  return <Agenda perfil="GESTOR" searchParams={await searchParams} />;
}
