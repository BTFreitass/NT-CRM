import { FichaReserva } from "@/components/reservas/FichaReserva";

export const metadata = { title: "Reserva" };

export default async function Page({ params }: PageProps<"/imobiliaria/reservas/[id]">) {
  const { id } = await params;
  return <FichaReserva perfil="IMOBILIARIA" id={id} />;
}
