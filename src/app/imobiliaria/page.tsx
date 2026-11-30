import { exigirContexto } from "@/lib/auth";

export const metadata = { title: "Início" };

export default async function Page() {
  const ctx = await exigirContexto("IMOBILIARIA");
  return <h1 className="text-2xl font-semibold">Olá, {ctx.nome.split(" ")[0]}</h1>;
}
