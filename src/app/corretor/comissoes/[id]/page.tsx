import { FichaComissao } from "@/components/comissoes/FichaComissao";

export const metadata = { title: "Comissão" };

export default async function Page({ params }: PageProps<"/corretor/comissoes/[id]">) {
  const { id } = await params;
  return <FichaComissao perfil="CORRETOR" id={id} />;
}
