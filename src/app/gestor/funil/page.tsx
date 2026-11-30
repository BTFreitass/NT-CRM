import { FunilVendas } from "@/components/funil/FunilVendas";

export const metadata = { title: "Funil de vendas" };

export default async function Page({ searchParams }: PageProps<"/gestor/funil">) {
  return <FunilVendas perfil="GESTOR" searchParams={await searchParams} />;
}
