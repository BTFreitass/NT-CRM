import { FichaLead } from "@/components/leads/FichaLead";

export const metadata = { title: "Lead" };

export default async function Page({ params, searchParams }: PageProps<"/gestor/leads/[id]">) {
  const [{ id }, { aba }] = await Promise.all([params, searchParams]);
  return <FichaLead perfil="GESTOR" id={id} aba={typeof aba === "string" ? aba : undefined} />;
}
