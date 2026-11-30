import { VerContrato } from "@/components/contratos/VerContrato";

export const metadata = { title: "Contrato" };

export default async function Page({ params }: PageProps<"/corretor/contratos/[id]">) {
  const { id } = await params;
  return <VerContrato perfil="CORRETOR" id={id} />;
}
