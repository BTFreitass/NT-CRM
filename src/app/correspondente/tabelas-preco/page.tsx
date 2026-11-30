import { ConsultaTabelas } from "@/components/precos/ConsultaTabelas";

export const metadata = { title: "Tabelas de preço" };

export default function Page() {
  return <ConsultaTabelas perfil="CORRESPONDENTE" />;
}
