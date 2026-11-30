import { FichaComissao } from "@/components/comissoes/FichaComissao";

export const metadata = { title: "Comissão" };

export default async function Page({ params }: PageProps<"/imobiliaria/comissoes/[id]">) {
  const { id } = await params;
  return <FichaComissao perfil="IMOBILIARIA" id={id} />;
}
