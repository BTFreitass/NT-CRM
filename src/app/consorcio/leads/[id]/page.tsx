import { FichaLead } from "@/components/leads/FichaLead";

export const metadata = { title: "Lead · Consórcio" };

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ aba?: string }>;
}) {
  const { id } = await params;
  const { aba } = await searchParams;
  return <FichaLead perfil="CONSORCIO" id={id} aba={aba} />;
}
