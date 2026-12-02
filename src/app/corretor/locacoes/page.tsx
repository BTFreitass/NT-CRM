import type { Metadata } from "next";
import { PaginaLocacoes } from "@/components/locacoes/PaginaLocacoes";

export const metadata: Metadata = { title: "Gestão de Locações" };

export default function CorretorLocacoesPage() {
  return <PaginaLocacoes perfil="CORRETOR" />;
}
