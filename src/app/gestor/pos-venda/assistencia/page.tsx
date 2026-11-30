import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarChamadosGestor } from "@/modules/posvenda/assistencia.service";
import { GerenciadorChamados } from "./GerenciadorChamados";

export const metadata: Metadata = { title: "Assistência técnica" };

export default async function AssistenciaGestorPage() {
  const ctx = await exigirContexto("GESTOR");
  const chamados = await listarChamadosGestor(ctx);

  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Assistência técnica (pós-venda)</h1>
        <p className="text-sm text-muted-foreground">
          Acompanhe chamados abertos pelo Portal do Cliente, agende vistorias, defina prazos e registre o laudo técnico.
        </p>
      </div>
      <GerenciadorChamados
        chamados={chamados.map((c) => ({
          id: c.id,
          protocolo: c.protocolo,
          categoria: c.categoria,
          titulo: c.titulo,
          descricao: c.descricao,
          prioridade: c.prioridade,
          status: c.status,
          pessoaNome: c.pessoa.nome,
          unidadeResumo: `${c.reserva.unidade.bloco.etapa.empreendimento.nome} · ${c.reserva.unidade.bloco.nome} · Unid. ${c.reserva.unidade.numero}`,
          dataVistoria: c.dataVistoria ? c.dataVistoria.toISOString().slice(0, 10) : "",
          prazoConclusao: c.prazoConclusao ? c.prazoConclusao.toISOString().slice(0, 10) : "",
          laudo: c.laudo ?? "",
          criadoEm: c.criadoEm.toISOString(),
        }))}
      />
    </div>
  );
}
