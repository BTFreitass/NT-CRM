import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarGruposEMembros } from "@/modules/permissoes/grupos.service";
import { PainelGruposPermissao } from "@/components/permissoes/PainelGruposPermissao";

export const metadata: Metadata = { title: "Grupos e permissões · Imobiliária" };

export default async function ImobiliariaGruposPage() {
  const ctx = await exigirContexto("IMOBILIARIA");
  const dados = await listarGruposEMembros(ctx);
  return (
    <PainelGruposPermissao
      perfil="IMOBILIARIA"
      catalogo={dados.catalogo}
      grupos={dados.grupos}
      usuarios={dados.usuarios}
    />
  );
}
