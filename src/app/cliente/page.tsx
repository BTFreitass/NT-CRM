import { EmConstrucao } from "@/components/shared/EmConstrucao";
import { exigirContexto } from "@/lib/auth";

export const metadata = { title: "Portal do Cliente" };

export default async function Page() {
  await exigirContexto("CLIENTE");
  return <EmConstrucao titulo="Portal do Cliente" fase={5} texto="Unidades, boletos, andamento da obra, documentos e chamados." />;
}
