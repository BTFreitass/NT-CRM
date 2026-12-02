"use server";

import { revalidatePath } from "next/cache";
import type { Perfil } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { apenasDigitos } from "@/lib/format";
import { PAINEIS } from "@/lib/paineis";
import { prisma } from "@/lib/prisma";
import { executar, type Resultado } from "@/lib/result";
import { escopoLead } from "@/lib/scope";

/**
 * Envia mensagem WhatsApp real via integração configurada (Evolution API / Z-API / Cloud API)
 * ou retorna `modo: "web"` para abertura automática no WhatsApp Web, sempre registrando a interação no lead.
 */
export async function enviarWhatsAppLeadAction(
  perfil: Perfil,
  leadId: string,
  mensagem: string,
): Promise<Resultado<{ modo: "api" | "web"; waUrl?: string }>> {
  return executar(async () => {
    const ctx = await exigirContexto(perfil);
    const texto = mensagem.trim();
    if (!texto) throw new Error("Escreva uma mensagem antes de enviar.");

    const lead = await prisma.lead.findFirst({
      where: { id: leadId, ...escopoLead(ctx) },
      include: { pessoa: { select: { telefone: true } } },
    });
    if (!lead) throw new Error("Lead não encontrado.");

    const fone = apenasDigitos(lead.pessoa.telefone);
    if (!fone) throw new Error("Este lead não possui telefone cadastrado.");
    const numeroIntl = fone.startsWith("55") ? fone : `55${fone}`;

    const cfg = await prisma.integracaoConfig.findUnique({
      where: { empresaId_tipo: { empresaId: ctx.empresaId, tipo: "WHATSAPP" } },
    });

    const dadosCfg = (cfg?.config ?? {}) as Record<string, string | undefined>;
    const endpoint = dadosCfg.endpoint || dadosCfg.url || "";
    const apiKey = dadosCfg.apiKey || dadosCfg.token || "";

    let modo: "api" | "web" = "web";

    if (cfg?.ativa && !cfg.modoSimulacao && endpoint) {
      const resp = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(apiKey ? { apikey: apiKey, Authorization: `Bearer ${apiKey}` } : {}),
        },
        body: JSON.stringify({
          number: numeroIntl,
          phone: numeroIntl,
          text: texto,
          message: texto,
        }),
      });
      await prisma.integracaoLog.create({
        data: {
          empresaId: ctx.empresaId,
          tipo: "WHATSAPP",
          provedor: cfg.provedor,
          evento: "ENVIO_MENSAGEM",
          entidade: "Lead",
          entidadeId: lead.id,
          destino: numeroIntl,
          status: resp.ok ? "SUCESSO" : "ERRO",
          detalhes: resp.ok ? "Enviado pela ficha do lead" : `HTTP ${resp.status}`,
        },
      });
      if (!resp.ok) {
        throw new Error(`Falha ao enviar via API WhatsApp (${cfg.provedor}): HTTP ${resp.status}.`);
      }
      modo = "api";
    }

    await prisma.interacao.create({
      data: {
        empresaId: ctx.empresaId,
        leadId: lead.id,
        usuarioId: ctx.usuarioId,
        tipo: "WHATSAPP",
        texto: modo === "api" ? `[API WhatsApp] ${texto}` : texto,
      },
    });

    revalidatePath(PAINEIS[perfil].rota, "layout");
    return {
      modo,
      waUrl: modo === "web" ? `https://wa.me/${numeroIntl}?text=${encodeURIComponent(texto)}` : undefined,
    };
  });
}
