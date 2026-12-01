import { FunilVendas } from "@/components/funil/FunilVendas";

export const metadata = { title: "Funil de vendas" };

export default async function Page({ searchParams }: PageProps<"/coordenador/funil">) {
  return <FunilVendas perfil="COORDENADOR" searchParams={await searchParams} />;
}
