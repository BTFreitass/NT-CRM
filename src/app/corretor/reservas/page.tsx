import { ListaReservas } from "@/components/reservas/ListaReservas";

export const metadata = { title: "Reservas" };

export default async function Page({ searchParams }: PageProps<"/corretor/reservas">) {
  return <ListaReservas perfil="CORRETOR" modo="lista" searchParams={await searchParams} />;
}
