import { FichaPreCadastro } from "@/components/precadastros/FichaPreCadastro";

export const metadata = { title: "Pré-cadastro" };

export default async function Page({ params }: PageProps<"/coordenador/pre-cadastros/[id]">) {
  const { id } = await params;
  return <FichaPreCadastro perfil="COORDENADOR" id={id} />;
}
