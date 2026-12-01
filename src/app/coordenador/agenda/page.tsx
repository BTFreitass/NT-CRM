import { Agenda } from "@/components/agenda/Agenda";

export const metadata = { title: "Agenda" };

export default async function Page({ searchParams }: PageProps<"/coordenador/agenda">) {
  return <Agenda perfil="COORDENADOR" searchParams={await searchParams} />;
}
