import { FunilVendas } from "@/components/funil/FunilVendas";

export const metadata = { title: "Funil de vendas" };

export default async function Page({ searchParams }: PageProps<"/corretor/funil">) {
  return <FunilVendas perfil="CORRETOR" searchParams={await searchParams} />;
}
