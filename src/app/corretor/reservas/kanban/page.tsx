import { ListaReservas } from "@/components/reservas/ListaReservas";

export const metadata = { title: "Reservas" };

export default async function Page({ searchParams }: PageProps<"/corretor/reservas/kanban">) {
  return <ListaReservas perfil="CORRETOR" modo="kanban" searchParams={await searchParams} />;
}
