import { ListaPreCadastros } from "@/components/precadastros/ListaPreCadastros";

export const metadata = { title: "Pré-cadastros" };

export default async function Page({ searchParams }: PageProps<"/correspondente/pre-cadastros/kanban">) {
  return <ListaPreCadastros perfil="CORRESPONDENTE" modo="kanban" searchParams={await searchParams} />;
}
