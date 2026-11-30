import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { PAINEIS } from "@/lib/paineis";

export default async function Home() {
  const session = await auth();
  const u = session?.user;
  if (!u?.id) redirect("/login");
  if (u.perfilAtivo) redirect(PAINEIS[u.perfilAtivo].rota);
  if (u.perfis.length === 1) redirect(PAINEIS[u.perfis[0]].rota);
  redirect("/escolher-painel");
}
