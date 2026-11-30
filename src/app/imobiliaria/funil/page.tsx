import { FunilVendas } from "@/components/funil/FunilVendas";

export const metadata = { title: "Funil de vendas" };

export default async function Page({ searchParams }: PageProps<"/imobiliaria/funil">) {
  return <FunilVendas perfil="IMOBILIARIA" searchParams={await searchParams} />;
}
