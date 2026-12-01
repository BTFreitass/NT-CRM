import { ListaReservas } from "@/components/reservas/ListaReservas";

export const metadata = { title: "Reservas" };

export default async function Page({ searchParams }: PageProps<"/coordenador/reservas/kanban">) {
  return <ListaReservas perfil="COORDENADOR" modo="kanban" searchParams={await searchParams} />;
}
