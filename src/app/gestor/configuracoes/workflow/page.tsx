import type { Metadata } from "next";
import Link from "next/link";
import type { Processo } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { listarSituacoesComUso } from "@/modules/workflow/workflow.service";
import { EditorWorkflow } from "./EditorWorkflow";

export const metadata: Metadata = { title: "Workflow" };

const PROCESSOS_UI = [
  { id: "LEAD", nome: "Leads", fase: 1 },
  { id: "PRECADASTRO", nome: "Pré-cadastros", fase: 1 },
  { id: "RESERVA", nome: "Reservas", fase: 1 },
  { id: "COMISSAO", nome: "Comissões", fase: 3 },
  { id: "REPASSE", nome: "Repasses", fase: 3 },
  { id: "ATENDIMENTO", nome: "Atendimentos", fase: 5 },
  { id: "ASSISTENCIA", nome: "Assistência técnica", fase: 5 },
] as const;

export default async function WorkflowPage({ searchParams }: PageProps<"/gestor/configuracoes/workflow">) {
  const ctx = await exigirContexto("GESTOR");
  const { processo: p } = await searchParams;
  const processo = (["LEAD", "PRECADASTRO", "RESERVA"].includes(String(p)) ? p : "LEAD") as "LEAD" | "PRECADASTRO" | "RESERVA";
  const situacoes = await listarSituacoesComUso(ctx, processo as Processo);
  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Workflow</h1>
        <p className="text-sm text-muted-foreground">
          As situações de cada processo viram as colunas dos kanbans. Arraste para mudar a ordem.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {PROCESSOS_UI.map((p) =>
          p.fase === 1 ? (
            <Link
              key={p.id}
              href={`?processo=${p.id}`}
              className={
                p.id === processo
                  ? "rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground"
                  : "rounded-md border px-3 py-1.5 text-sm hover:bg-accent"
              }
            >
              {p.nome}
            </Link>
          ) : (
            <span key={p.id} className="rounded-md border px-3 py-1.5 text-sm text-muted-foreground" title={`Disponível na Fase ${p.fase}`}>
              {p.nome}
              <span className="ml-1 text-[10px]">· Fase {p.fase}</span>
            </span>
          ),
        )}
      </div>
      <EditorWorkflow
        key={JSON.stringify(situacoes)}
        processo={processo}
        situacoes={situacoes.map((s) => ({
          id: s.id,
          nome: s.nome,
          cor: s.cor,
          prazoHoras: s.prazoHoras,
          finaliza: s.finaliza,
          cancela: s.cancela,
          camposObrigatorios: s.camposObrigatorios,
          documentosObrigatorios: s.documentosObrigatorios,
          perfisPermitidos: s.perfisPermitidos,
          emUso: s.emUso,
        }))}
      />
    </div>
  );
}
