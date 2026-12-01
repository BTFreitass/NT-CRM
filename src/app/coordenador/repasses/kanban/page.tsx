import { ListaRepasses } from "@/components/repasses/ListaRepasses";

export const metadata = { title: "Repasses" };

export default async function Page({ searchParams }: PageProps<"/coordenador/repasses/kanban">) {
  return <ListaRepasses perfil="COORDENADOR" modo="kanban" searchParams={await searchParams} />;
}
