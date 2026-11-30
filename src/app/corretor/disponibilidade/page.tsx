import { EspelhoVendas } from "@/components/shared/EspelhoVendas";

export const metadata = { title: "Disponibilidade" };

export default async function Page({ searchParams }: PageProps<"/corretor/disponibilidade">) {
  return <EspelhoVendas perfil="CORRETOR" searchParams={await searchParams} />;
}
