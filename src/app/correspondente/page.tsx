import { EmConstrucao } from "@/components/shared/EmConstrucao";
import { exigirContexto } from "@/lib/auth";

export const metadata = { title: "Painel do Correspondente" };

export default async function Page() {
  await exigirContexto("CORRESPONDENTE");
  return <EmConstrucao titulo="Painel do Correspondente" fase={3} texto="Fila de pré-cadastros, parecer de crédito, chat com o corretor e kanban de repasse." />;
}
