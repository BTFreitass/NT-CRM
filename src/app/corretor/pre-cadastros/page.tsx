import { ListaPreCadastros } from "@/components/precadastros/ListaPreCadastros";

export const metadata = { title: "Pré-cadastros" };

export default async function Page({ searchParams }: PageProps<"/corretor/pre-cadastros">) {
  return <ListaPreCadastros perfil="CORRETOR" modo="lista" searchParams={await searchParams} />;
}
