import { ListaRepasses } from "@/components/repasses/ListaRepasses";

export const metadata = { title: "Repasses" };

export default async function Page({ searchParams }: PageProps<"/correspondente/repasses">) {
  return <ListaRepasses perfil="CORRESPONDENTE" modo="lista" searchParams={await searchParams} />;
}
