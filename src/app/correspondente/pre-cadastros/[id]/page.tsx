import { FichaPreCadastro } from "@/components/precadastros/FichaPreCadastro";

export const metadata = { title: "Pré-cadastro" };

export default async function Page({ params }: PageProps<"/correspondente/pre-cadastros/[id]">) {
  const { id } = await params;
  return <FichaPreCadastro perfil="CORRESPONDENTE" id={id} />;
}
