import { EspelhoVendas } from "@/components/shared/EspelhoVendas";

export const metadata = { title: "Disponibilidade" };

export default async function Page({ searchParams }: PageProps<"/coordenador/disponibilidade">) {
  return <EspelhoVendas perfil="COORDENADOR" searchParams={await searchParams} />;
}
