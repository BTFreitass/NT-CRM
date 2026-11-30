import { FichaRepasse } from "@/components/repasses/FichaRepasse";

export const metadata = { title: "Repasse" };

export default async function Page({ params }: PageProps<"/imobiliaria/repasses/[id]">) {
  const { id } = await params;
  return <FichaRepasse perfil="IMOBILIARIA" id={id} />;
}
