import type { Metadata } from "next";
import { PaginaConsorcios } from "@/components/consorcios/PaginaConsorcios";

export const metadata: Metadata = { title: "Simulador de Consórcio" };

export default function ConsorcioSimuladorPage() {
  return <PaginaConsorcios perfil="CONSORCIO" abaInicial="simulador" />;
}
