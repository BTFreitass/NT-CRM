import { ListaReservas } from "@/components/reservas/ListaReservas";

export const metadata = { title: "Reservas" };

export default async function Page({ searchParams }: PageProps<"/imobiliaria/reservas/kanban">) {
  return <ListaReservas perfil="IMOBILIARIA" modo="kanban" searchParams={await searchParams} />;
}
