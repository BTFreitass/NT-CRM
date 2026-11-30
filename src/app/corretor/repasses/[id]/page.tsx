import { FichaRepasse } from "@/components/repasses/FichaRepasse";

export const metadata = { title: "Repasse" };

export default async function Page({ params }: PageProps<"/corretor/repasses/[id]">) {
  const { id } = await params;
  return <FichaRepasse perfil="CORRETOR" id={id} />;
}
