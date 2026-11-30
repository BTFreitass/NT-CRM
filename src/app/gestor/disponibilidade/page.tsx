import { EspelhoVendas } from "@/components/shared/EspelhoVendas";

export const metadata = { title: "Disponibilidade" };

export default async function Page({ searchParams }: PageProps<"/gestor/disponibilidade">) {
  return <EspelhoVendas perfil="GESTOR" searchParams={await searchParams} />;
}
