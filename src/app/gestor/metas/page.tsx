import { exigirContexto } from "@/lib/auth";
import { obterPainelMetas } from "@/modules/metas/metas.service";
import { PainelMetas } from "./PainelMetas";

export default async function GestorMetasPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string }>;
}) {
  const ctx = await exigirContexto("GESTOR");
  const { mes } = await searchParams;
  const dados = await obterPainelMetas(ctx, mes);

  return (
    <PainelMetas
      competencia={dados.competencia}
      empresa={dados.empresa}
      corretores={dados.corretores}
      ranking={dados.ranking}
    />
  );
}
