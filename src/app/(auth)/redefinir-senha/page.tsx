import { FormRedefinir } from "./FormRedefinir";

export default async function RedefinirSenhaPage({ searchParams }: PageProps<"/redefinir-senha">) {
  const { token } = await searchParams;
  return <FormRedefinir token={typeof token === "string" ? token : ""} />;
}
