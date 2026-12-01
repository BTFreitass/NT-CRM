import { exigirContexto } from "@/lib/auth";
import { obterPainelMetas } from "@/modules/metas/metas.service";
import { PainelMetas } from "@/app/gestor/metas/PainelMetas";

export const metadata = { title: "Metas e gamificação · Coordenador" };

export default async function CoordenadorMetasPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string }>;
}) {
  const ctx = await exigirContexto("COORDENADOR");
  const { mes } = await searchParams;
  const dados = await obterPainelMetas(ctx, mes);

  return (
    <PainelMetas
      perfil="COORDENADOR"
      competencia={dados.competencia}
      empresa={dados.empresa}
      corretores={dados.corretores}
      ranking={dados.ranking}
    />
  );
}
