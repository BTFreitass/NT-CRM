import { ListaRepasses } from "@/components/repasses/ListaRepasses";

export const metadata = { title: "Repasses" };

export default async function Page({ searchParams }: PageProps<"/imobiliaria/repasses/kanban">) {
  return <ListaRepasses perfil="IMOBILIARIA" modo="kanban" searchParams={await searchParams} />;
}
