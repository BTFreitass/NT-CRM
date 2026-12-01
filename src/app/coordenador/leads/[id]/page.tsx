import { FichaLead } from "@/components/leads/FichaLead";

export const metadata = { title: "Lead" };

export default async function Page({ params, searchParams }: PageProps<"/coordenador/leads/[id]">) {
  const [{ id }, { aba }] = await Promise.all([params, searchParams]);
  return <FichaLead perfil="COORDENADOR" id={id} aba={typeof aba === "string" ? aba : undefined} />;
}
