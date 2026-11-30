import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarCentralComercial } from "@/modules/comercial/comercial.service";
import { CentralMateriais } from "@/components/comercial/CentralMateriais";

export const metadata: Metadata = { title: "Materiais e comunicados" };

export default async function MateriaisImobiliariaPage() {
  const ctx = await exigirContexto("IMOBILIARIA");
  const { materiais, comunicados } = await listarCentralComercial(ctx);
  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Materiais e comunicados</h1>
        <p className="text-sm text-muted-foreground">Baixe books, plantas e acompanhe campanhas comerciais.</p>
      </div>
      <CentralMateriais
        podeEditar={false}
        empreendimentos={[]}
        materiais={materiais.map((m) => ({
          id: m.id,
          titulo: m.titulo,
          tipo: m.tipo,
          url: m.url,
          descricao: m.descricao,
          empreendimentoNome: m.empreendimento?.nome ?? null,
        }))}
        comunicados={comunicados.map((c) => ({
          id: c.id,
          titulo: c.titulo,
          conteudo: c.conteudo,
          destaque: c.destaque,
          autorNome: c.autor.nome,
          criadoEm: c.criadoEm.toISOString(),
        }))}
        templates={[]}
      />
    </div>
  );
}
