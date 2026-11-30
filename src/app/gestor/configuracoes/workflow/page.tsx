import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarSituacoesComUso } from "@/modules/workflow/workflow.service";
import { EditorWorkflow } from "./EditorWorkflow";

export const metadata: Metadata = { title: "Workflow" };

const PROCESSOS_UI = [
  { id: "LEAD", nome: "Leads", fase: 1 },
  { id: "PRECADASTRO", nome: "Pré-cadastros", fase: 2 },
  { id: "RESERVA", nome: "Reservas", fase: 2 },
  { id: "COMISSAO", nome: "Comissões", fase: 3 },
  { id: "REPASSE", nome: "Repasses", fase: 3 },
  { id: "ATENDIMENTO", nome: "Atendimentos", fase: 5 },
  { id: "ASSISTENCIA", nome: "Assistência técnica", fase: 5 },
] as const;

export default async function WorkflowPage() {
  const ctx = await exigirContexto("GESTOR");
  const situacoes = await listarSituacoesComUso(ctx, "LEAD");
  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Workflow</h1>
        <p className="text-sm text-muted-foreground">
          As situações de cada processo viram as colunas dos kanbans. Arraste para mudar a ordem.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {PROCESSOS_UI.map((p) => (
          <span
            key={p.id}
            className={
              p.id === "LEAD"
                ? "rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground"
                : "rounded-md border px-3 py-1.5 text-sm text-muted-foreground"
            }
            title={p.id === "LEAD" ? undefined : `Disponível na Fase ${p.fase}`}
          >
            {p.nome}
            {p.id !== "LEAD" && <span className="ml-1 text-[10px]">· Fase {p.fase}</span>}
          </span>
        ))}
      </div>
      <EditorWorkflow
        key={JSON.stringify(situacoes)}
        processo="LEAD"
        situacoes={situacoes.map((s) => ({
          id: s.id,
          nome: s.nome,
          cor: s.cor,
          prazoHoras: s.prazoHoras,
          finaliza: s.finaliza,
          cancela: s.cancela,
          camposObrigatorios: s.camposObrigatorios,
          emUso: s.emUso,
        }))}
      />
    </div>
  );
}
