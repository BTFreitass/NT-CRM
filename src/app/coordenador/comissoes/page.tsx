import { ListaComissoes } from "@/components/comissoes/ListaComissoes";

export const metadata = { title: "Comissões" };

export default async function Page({ searchParams }: PageProps<"/coordenador/comissoes">) {
  return <ListaComissoes perfil="COORDENADOR" modo="lista" searchParams={await searchParams} />;
}
