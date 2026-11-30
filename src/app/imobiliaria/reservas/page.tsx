import { ListaReservas } from "@/components/reservas/ListaReservas";

export const metadata = { title: "Reservas" };

export default async function Page({ searchParams }: PageProps<"/imobiliaria/reservas">) {
  return <ListaReservas perfil="IMOBILIARIA" modo="lista" searchParams={await searchParams} />;
}
