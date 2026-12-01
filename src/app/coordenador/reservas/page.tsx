import { ListaReservas } from "@/components/reservas/ListaReservas";

export const metadata = { title: "Reservas" };

export default async function Page({ searchParams }: PageProps<"/coordenador/reservas">) {
  return <ListaReservas perfil="COORDENADOR" modo="lista" searchParams={await searchParams} />;
}
