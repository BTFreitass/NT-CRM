import type { Metadata } from "next";
import { PaginaConsorcios } from "@/components/consorcios/PaginaConsorcios";

export const metadata: Metadata = { title: "Andamento de Consórcios" };

export default function ConsorcioKanbanPage() {
  return <PaginaConsorcios perfil="CONSORCIO" abaInicial="kanban" />;
}
