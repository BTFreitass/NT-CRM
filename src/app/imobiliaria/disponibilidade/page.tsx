import { EspelhoVendas } from "@/components/shared/EspelhoVendas";

export const metadata = { title: "Disponibilidade" };

export default async function Page({ searchParams }: PageProps<"/imobiliaria/disponibilidade">) {
  return <EspelhoVendas perfil="IMOBILIARIA" searchParams={await searchParams} />;
}
