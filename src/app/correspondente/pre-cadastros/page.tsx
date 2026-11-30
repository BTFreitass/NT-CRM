import { ListaPreCadastros } from "@/components/precadastros/ListaPreCadastros";

export const metadata = { title: "Pré-cadastros" };

export default async function Page({ searchParams }: PageProps<"/correspondente/pre-cadastros">) {
  return <ListaPreCadastros perfil="CORRESPONDENTE" modo="lista" searchParams={await searchParams} />;
}
