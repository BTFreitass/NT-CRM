import { EmConstrucao } from "@/components/shared/EmConstrucao";
import { exigirContexto } from "@/lib/auth";

export const metadata = { title: "Ponto de Venda" };

export default async function Page() {
  await exigirContexto("PDV");
  return <EmConstrucao titulo="Ponto de Venda" fase={4} texto="Recepção rápida de visitantes, corretor da vez e check-in de plantão." />;
}
