import { ListaComissoes } from "@/components/comissoes/ListaComissoes";

export const metadata = { title: "Comissões" };

export default async function Page({ searchParams }: PageProps<"/imobiliaria/comissoes/kanban">) {
  return <ListaComissoes perfil="IMOBILIARIA" modo="kanban" searchParams={await searchParams} />;
}
