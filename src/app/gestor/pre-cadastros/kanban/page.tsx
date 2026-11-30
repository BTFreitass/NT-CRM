import { ListaPreCadastros } from "@/components/precadastros/ListaPreCadastros";

export const metadata = { title: "Pré-cadastros" };

export default async function Page({ searchParams }: PageProps<"/gestor/pre-cadastros/kanban">) {
  return <ListaPreCadastros perfil="GESTOR" modo="kanban" searchParams={await searchParams} />;
}
