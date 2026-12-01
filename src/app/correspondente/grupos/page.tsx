import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarGruposEMembros } from "@/modules/permissoes/grupos.service";
import { PainelGruposPermissao } from "@/components/permissoes/PainelGruposPermissao";

export const metadata: Metadata = { title: "Grupos e permissões · Correspondente" };

export default async function CorrespondenteGruposPage() {
  const ctx = await exigirContexto("CORRESPONDENTE");
  const dados = await listarGruposEMembros(ctx);
  return (
    <PainelGruposPermissao
      perfil="CORRESPONDENTE"
      catalogo={dados.catalogo}
      grupos={dados.grupos}
      usuarios={dados.usuarios}
    />
  );
}
