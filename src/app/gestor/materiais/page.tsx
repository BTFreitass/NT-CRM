import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarCentralComercial } from "@/modules/comercial/comercial.service";
import { opcoesEmpreendimentos } from "@/modules/empreendimentos/empreendimentos.service";
import { CentralMateriais } from "@/components/comercial/CentralMateriais";

export const metadata: Metadata = { title: "Materiais e comunicados" };

export default async function MateriaisGestorPage() {
  const ctx = await exigirContexto("GESTOR");
  const [{ materiais, comunicados, templates }, empreendimentos] = await Promise.all([
    listarCentralComercial(ctx),
    opcoesEmpreendimentos(ctx),
  ]);

  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Materiais, comunicados e templates</h1>
        <p className="text-sm text-muted-foreground">Centralize books, plantas, campanhas comerciais e mensagens rápidas de WhatsApp.</p>
      </div>
      <CentralMateriais
        podeEditar
        empreendimentos={empreendimentos.map((e) => ({ id: e.id, nome: e.nome }))}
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
        templates={templates.map((t) => ({ id: t.id, titulo: t.titulo, texto: t.texto }))}
      />
    </div>
  );
}
