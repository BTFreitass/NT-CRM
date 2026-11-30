import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarWebhooks } from "@/modules/webhooks/webhooks.service";
import { opcoesEmpreendimentos } from "@/modules/empreendimentos/empreendimentos.service";
import { GerenciadorWebhooks } from "./GerenciadorWebhooks";

export const metadata: Metadata = { title: "Webhooks e automações" };

export default async function WebhooksPage() {
  const ctx = await exigirContexto("GESTOR");
  const [{ webhooks, logs }, empreendimentos] = await Promise.all([listarWebhooks(ctx), opcoesEmpreendimentos(ctx)]);

  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Webhooks e automações</h1>
        <p className="text-sm text-muted-foreground">
          Configure endpoints para receber leads externos e acompanhe o vencimento automático de leads e reservas.
        </p>
      </div>
      <GerenciadorWebhooks
        webhooks={webhooks.map((w) => ({
          id: w.id,
          nome: w.nome,
          origem: w.origem,
          empreendimentoNome: w.empreendimento?.nome ?? null,
          token: w.token,
          ativo: w.ativo,
          recebidos: w.recebidos,
          ultimoRecebidoEm: w.ultimoRecebidoEm?.toISOString() ?? null,
        }))}
        logs={logs.map((l) => ({
          id: l.id,
          webhookNome: l.webhook.nome,
          status: l.status,
          mensagem: l.mensagem,
          criadoEm: l.criadoEm.toISOString(),
        }))}
        empreendimentos={empreendimentos.map((e) => ({ id: e.id, nome: e.nome }))}
      />
    </div>
  );
}
