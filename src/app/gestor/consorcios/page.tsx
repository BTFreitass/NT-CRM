import type { Metadata } from "next";
import { PaginaConsorcios } from "@/components/consorcios/PaginaConsorcios";

export const metadata: Metadata = { title: "Consórcios" };

export default function GestorConsorciosPage() {
  return <PaginaConsorcios perfil="GESTOR" />;
}
