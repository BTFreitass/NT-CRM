import { Agenda } from "@/components/agenda/Agenda";

export const metadata = { title: "Agenda" };

export default async function Page({ searchParams }: PageProps<"/imobiliaria/agenda">) {
  return <Agenda perfil="IMOBILIARIA" searchParams={await searchParams} />;
}
