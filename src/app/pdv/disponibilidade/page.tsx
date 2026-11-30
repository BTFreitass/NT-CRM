import { EspelhoVendas } from "@/components/shared/EspelhoVendas";

export const metadata = { title: "Disponibilidade" };

export default async function Page({ searchParams }: PageProps<"/pdv/disponibilidade">) {
  return <EspelhoVendas perfil="PDV" searchParams={await searchParams} />;
}
