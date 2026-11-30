import { EspelhoVendas } from "@/components/shared/EspelhoVendas";

export const metadata = { title: "Disponibilidade" };

export default async function Page({ searchParams }: PageProps<"/correspondente/disponibilidade">) {
  return <EspelhoVendas perfil="CORRESPONDENTE" searchParams={await searchParams} />;
}
