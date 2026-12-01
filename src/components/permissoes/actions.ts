"use server";

import { revalidatePath } from "next/cache";
import { exigirContexto } from "@/lib/auth";
import type { EscopoGrupo } from "@/modules/permissoes/permissoes.catalogo";
import { excluirGrupoPermissao, salvarGrupoPermissao } from "@/modules/permissoes/grupos.service";

function revalidarRotasGrupos() {
  revalidatePath("/gestor/configuracoes/grupos");
  revalidatePath("/imobiliaria/grupos");
  revalidatePath("/correspondente/grupos");
}

export async function salvarGrupoAction(
  perfil: EscopoGrupo,
  input: {
    id?: string;
    nome: string;
    descricao?: string;
    permissoes: string[];
    membrosIds: string[];
  },
) {
  const ctx = await exigirContexto(perfil);
  const res = await salvarGrupoPermissao(ctx, input);
  if (res.ok) revalidarRotasGrupos();
  return res;
}

export async function excluirGrupoAction(perfil: EscopoGrupo, grupoId: string) {
  const ctx = await exigirContexto(perfil);
  const res = await excluirGrupoPermissao(ctx, grupoId);
  if (res.ok) revalidarRotasGrupos();
  return res;
}
