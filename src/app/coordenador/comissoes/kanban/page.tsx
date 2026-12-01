import { ListaComissoes } from "@/components/comissoes/ListaComissoes";

export const metadata = { title: "Comissões" };

export default async function Page({ searchParams }: PageProps<"/coordenador/comissoes/kanban">) {
  return <ListaComissoes perfil="COORDENADOR" modo="kanban" searchParams={await searchParams} />;
}
