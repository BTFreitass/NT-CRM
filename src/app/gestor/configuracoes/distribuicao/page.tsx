import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarFilas } from "@/modules/distribuicao/distribuicao.service";
import { opcoesEmpreendimentos } from "@/modules/empreendimentos/empreendimentos.service";
import { listarCorretores } from "@/modules/leads/leads.service";
import { GerenciadorFilas } from "./GerenciadorFilas";

export const metadata: Metadata = { title: "Filas e roleta de leads" };

export default async function DistribuicaoPage() {
  const ctx = await exigirContexto("GESTOR");
  const [filas, empreendimentos, corretores] = await Promise.all([
    listarFilas(ctx),
    opcoesEmpreendimentos(ctx),
    listarCorretores(ctx),
  ]);

  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Filas e roleta de leads</h1>
        <p className="text-sm text-muted-foreground">
          Configure regras de distribuição automática para leads vindos de webhooks, site ou cadastro sem corretor definido.
        </p>
      </div>
      <GerenciadorFilas
        filas={filas.map((f) => ({
          id: f.id,
          nome: f.nome,
          empreendimentoId: f.empreendimentoId,
          empreendimentoNome: f.empreendimento?.nome ?? null,
          origem: f.origem,
          ativa: f.ativa,
          prioridade: f.prioridade,
          membros: f.membros.map((m) => ({
            id: m.id,
            corretorId: m.corretorId,
            corretorNome: m.corretor.nome,
            corretorAtivo: m.corretor.ativo,
            ativo: m.ativo,
            recebidos: m.recebidos,
            ultimoRecebidoEm: m.ultimoRecebidoEm?.toISOString() ?? null,
          })),
        }))}
        empreendimentos={empreendimentos.map((e) => ({ id: e.id, nome: e.nome }))}
        corretores={corretores.map((c) => ({ id: c.id, nome: c.nome }))}
      />
    </div>
  );
}
