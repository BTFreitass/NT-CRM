import { ListaComissoes } from "@/components/comissoes/ListaComissoes";

export const metadata = { title: "Comissões" };

export default async function Page({ searchParams }: PageProps<"/gestor/comissoes/kanban">) {
  return <ListaComissoes perfil="GESTOR" modo="kanban" searchParams={await searchParams} />;
}
