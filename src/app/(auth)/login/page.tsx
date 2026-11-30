import type { Metadata } from "next";
import { FormLogin } from "./FormLogin";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { voltar } = await searchParams;
  return <FormLogin voltar={typeof voltar === "string" ? voltar : undefined} />;
}
