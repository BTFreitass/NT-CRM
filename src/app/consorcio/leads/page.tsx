import { ListaLeads } from "@/components/leads/ListaLeads";

export const metadata = { title: "Meus leads · Consórcio" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <ListaLeads perfil="CONSORCIO" searchParams={await searchParams} />;
}
