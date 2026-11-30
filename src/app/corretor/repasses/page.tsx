import { ListaRepasses } from "@/components/repasses/ListaRepasses";

export const metadata = { title: "Repasses" };

export default async function Page({ searchParams }: PageProps<"/corretor/repasses">) {
  return <ListaRepasses perfil="CORRETOR" modo="lista" searchParams={await searchParams} />;
}
