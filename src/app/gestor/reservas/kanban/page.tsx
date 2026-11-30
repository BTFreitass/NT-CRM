import { ListaReservas } from "@/components/reservas/ListaReservas";

export const metadata = { title: "Reservas" };

export default async function Page({ searchParams }: PageProps<"/gestor/reservas/kanban">) {
  return <ListaReservas perfil="GESTOR" modo="kanban" searchParams={await searchParams} />;
}
