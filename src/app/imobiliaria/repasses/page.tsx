import { ListaRepasses } from "@/components/repasses/ListaRepasses";

export const metadata = { title: "Repasses" };

export default async function Page({ searchParams }: PageProps<"/imobiliaria/repasses">) {
  return <ListaRepasses perfil="IMOBILIARIA" modo="lista" searchParams={await searchParams} />;
}
