import { FichaLead } from "@/components/leads/FichaLead";

export const metadata = { title: "Lead" };

export default async function Page({ params, searchParams }: PageProps<"/imobiliaria/leads/[id]">) {
  const [{ id }, { aba }] = await Promise.all([params, searchParams]);
  return <FichaLead perfil="IMOBILIARIA" id={id} aba={typeof aba === "string" ? aba : undefined} />;
}
