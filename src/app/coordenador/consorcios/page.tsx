import type { Metadata } from "next";
import { PaginaConsorcios } from "@/components/consorcios/PaginaConsorcios";

export const metadata: Metadata = { title: "Consórcios" };

export default function CoordenadorConsorciosPage() {
  return <PaginaConsorcios perfil="COORDENADOR" />;
}
