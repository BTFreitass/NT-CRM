import { ListaComissoes } from "@/components/comissoes/ListaComissoes";

export const metadata = { title: "Comissões" };

export default async function Page({ searchParams }: PageProps<"/corretor/comissoes">) {
  return <ListaComissoes perfil="CORRETOR" modo="lista" searchParams={await searchParams} />;
}
