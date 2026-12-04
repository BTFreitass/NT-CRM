import type { Metadata } from "next";
import { PaginaConsorcios } from "@/components/consorcios/PaginaConsorcios";

export const metadata: Metadata = { title: "Consórcios" };

export default function CorretorConsorciosPage() {
  return <PaginaConsorcios perfil="CORRETOR" />;
}
