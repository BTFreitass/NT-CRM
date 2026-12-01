import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarGruposEMembros } from "@/modules/permissoes/grupos.service";
import { PainelGruposPermissao } from "@/components/permissoes/PainelGruposPermissao";

export const metadata: Metadata = { title: "Grupos e permissões" };

export default async function GestorGruposPage() {
  const ctx = await exigirContexto("GESTOR");
  const dados = await listarGruposEMembros(ctx);
  return (
    <PainelGruposPermissao
      perfil="GESTOR"
      catalogo={dados.catalogo}
      grupos={dados.grupos}
      usuarios={dados.usuarios}
    />
  );
}
