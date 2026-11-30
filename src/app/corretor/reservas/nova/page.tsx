import { NovaReserva } from "@/components/reservas/NovaReserva";

export const metadata = { title: "Nova reserva" };

export default async function Page({ searchParams }: PageProps<"/corretor/reservas/nova">) {
  const { unidade, lead } = await searchParams;
  return <NovaReserva perfil="CORRETOR" unidadeId={typeof unidade === "string" ? unidade : undefined} leadId={typeof lead === "string" ? lead : undefined} />;
}
