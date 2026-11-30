import { ListaRepasses } from "@/components/repasses/ListaRepasses";

export const metadata = { title: "Repasses" };

export default async function Page({ searchParams }: PageProps<"/correspondente/repasses/kanban">) {
  return <ListaRepasses perfil="CORRESPONDENTE" modo="kanban" searchParams={await searchParams} />;
}
