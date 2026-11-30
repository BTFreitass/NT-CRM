import { ListaRepasses } from "@/components/repasses/ListaRepasses";

export const metadata = { title: "Repasses" };

export default async function Page({ searchParams }: PageProps<"/gestor/repasses">) {
  return <ListaRepasses perfil="GESTOR" modo="lista" searchParams={await searchParams} />;
}
