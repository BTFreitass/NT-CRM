import { ListaComissoes } from "@/components/comissoes/ListaComissoes";

export const metadata = { title: "Comissões" };

export default async function Page({ searchParams }: PageProps<"/gestor/comissoes">) {
  return <ListaComissoes perfil="GESTOR" modo="lista" searchParams={await searchParams} />;
}
