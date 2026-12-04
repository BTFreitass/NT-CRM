import type { Metadata } from "next";
import { PaginaConsorcios } from "@/components/consorcios/PaginaConsorcios";

export const metadata: Metadata = { title: "Painel Consórcio" };

export default function ConsorcioInicioPage() {
  return <PaginaConsorcios perfil="CONSORCIO" abaInicial="lista" />;
}
