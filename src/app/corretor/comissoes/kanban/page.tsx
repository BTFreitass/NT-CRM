import { ListaComissoes } from "@/components/comissoes/ListaComissoes";

export const metadata = { title: "Comissões" };

export default async function Page({ searchParams }: PageProps<"/corretor/comissoes/kanban">) {
  return <ListaComissoes perfil="CORRETOR" modo="kanban" searchParams={await searchParams} />;
}
