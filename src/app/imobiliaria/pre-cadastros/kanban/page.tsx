import { ListaPreCadastros } from "@/components/precadastros/ListaPreCadastros";

export const metadata = { title: "Pré-cadastros" };

export default async function Page({ searchParams }: PageProps<"/imobiliaria/pre-cadastros/kanban">) {
  return <ListaPreCadastros perfil="IMOBILIARIA" modo="kanban" searchParams={await searchParams} />;
}
