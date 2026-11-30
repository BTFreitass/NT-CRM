import { ListaComissoes } from "@/components/comissoes/ListaComissoes";

export const metadata = { title: "Comissões" };

export default async function Page({ searchParams }: PageProps<"/imobiliaria/comissoes">) {
  return <ListaComissoes perfil="IMOBILIARIA" modo="lista" searchParams={await searchParams} />;
}
