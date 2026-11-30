import { ListaRepasses } from "@/components/repasses/ListaRepasses";

export const metadata = { title: "Repasses" };

export default async function Page({ searchParams }: PageProps<"/corretor/repasses/kanban">) {
  return <ListaRepasses perfil="CORRETOR" modo="kanban" searchParams={await searchParams} />;
}
