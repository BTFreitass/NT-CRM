import { ListaRepasses } from "@/components/repasses/ListaRepasses";

export const metadata = { title: "Repasses" };

export default async function Page({ searchParams }: PageProps<"/coordenador/repasses">) {
  return <ListaRepasses perfil="COORDENADOR" modo="lista" searchParams={await searchParams} />;
}
