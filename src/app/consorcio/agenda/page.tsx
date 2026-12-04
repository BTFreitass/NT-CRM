import { Agenda } from "@/components/agenda/Agenda";

export const metadata = { title: "Agenda · Consórcio" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <Agenda perfil="CONSORCIO" searchParams={await searchParams} />;
}
