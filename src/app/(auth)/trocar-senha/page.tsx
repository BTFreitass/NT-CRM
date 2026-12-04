import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { FormTrocarSenhaObrigatoria } from "./FormTrocarSenhaObrigatoria";

export const metadata: Metadata = { title: "Criar nova senha" };

export default async function TrocarSenhaPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (!session.user.deveTrocarSenha) redirect(session.user.superAdmin ? "/super-admin" : "/escolher-painel");
  return <FormTrocarSenhaObrigatoria nome={session.user.name.split(" ")[0]} />;
}
