import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/prisma";

function tokenIgual(recebido: string, esperado: string) {
  const a = Buffer.from(recebido);
  const b = Buffer.from(esperado);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Webhook do Asaas para baixa automática de faturas SaaS e controle de inadimplência.
 * Configure a URL /api/webhooks/asaas no painel do Asaas e ASAAS_WEBHOOK_TOKEN na Vercel (obrigatório em produção).
 */
export async function POST(request: Request) {
  const tokenEsperado = process.env.ASAAS_WEBHOOK_TOKEN;
  if (!tokenEsperado) {
    // Sem token configurado, qualquer um poderia dar baixa em faturas ou bloquear empresas.
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json({ ok: false, erro: "ASAAS_WEBHOOK_TOKEN não configurado." }, { status: 503 });
    }
  } else if (!tokenIgual(request.headers.get("asaas-access-token") ?? "", tokenEsperado)) {
    return NextResponse.json({ ok: false, erro: "Token inválido." }, { status: 401 });
  }

  let body: { event?: string; payment?: { id?: string; externalReference?: string } };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, erro: "JSON inválido." }, { status: 400 });
  }

  const paymentId = body.payment?.id;
  if (!paymentId) {
    return NextResponse.json({ ok: true, ignorado: true });
  }

  const fatura = await prisma.faturaSaaS.findUnique({ where: { asaasPaymentId: paymentId } });
  if (!fatura) {
    return NextResponse.json({ ok: true, ignorado: true });
  }

  const evento = body.event ?? "";
  if (evento === "PAYMENT_RECEIVED" || evento === "PAYMENT_CONFIRMED") {
    await prisma.$transaction([
      prisma.faturaSaaS.update({ where: { id: fatura.id }, data: { status: "PAGA", pagoEm: new Date() } }),
      prisma.empresa.update({
        where: { id: fatura.empresaId },
        data: { statusAssinatura: "ATIVA", bloqueadaMotivo: null },
      }),
    ]);
  } else if (evento === "PAYMENT_OVERDUE") {
    await prisma.$transaction([
      prisma.faturaSaaS.update({ where: { id: fatura.id }, data: { status: "VENCIDA" } }),
      prisma.empresa.update({
        where: { id: fatura.empresaId },
        data: { statusAssinatura: "INADIMPLENTE", bloqueadaMotivo: "Fatura vencida (notificação Asaas)." },
      }),
    ]);
  }

  return NextResponse.json({ ok: true, evento, faturaId: fatura.id });
}
