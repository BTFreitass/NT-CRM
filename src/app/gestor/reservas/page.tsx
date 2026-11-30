import { ListaReservas } from "@/components/reservas/ListaReservas";

export const metadata = { title: "Reservas" };

export default async function Page({ searchParams }: PageProps<"/gestor/reservas">) {
  return <ListaReservas perfil="GESTOR" modo="lista" searchParams={await searchParams} />;
}
