import { VerContrato } from "@/components/contratos/VerContrato";

export const metadata = { title: "Contrato" };

export default async function Page({ params }: PageProps<"/imobiliaria/contratos/[id]">) {
  const { id } = await params;
  return <VerContrato perfil="IMOBILIARIA" id={id} />;
}
