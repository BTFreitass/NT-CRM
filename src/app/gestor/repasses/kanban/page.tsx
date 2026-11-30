import { ListaRepasses } from "@/components/repasses/ListaRepasses";

export const metadata = { title: "Repasses" };

export default async function Page({ searchParams }: PageProps<"/gestor/repasses/kanban">) {
  return <ListaRepasses perfil="GESTOR" modo="kanban" searchParams={await searchParams} />;
}
