import { ListaPreCadastros } from "@/components/precadastros/ListaPreCadastros";

export const metadata = { title: "Pré-cadastros" };

export default async function Page({ searchParams }: PageProps<"/coordenador/pre-cadastros/kanban">) {
  return <ListaPreCadastros perfil="COORDENADOR" modo="kanban" searchParams={await searchParams} />;
}
