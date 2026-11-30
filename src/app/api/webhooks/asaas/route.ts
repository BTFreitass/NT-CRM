import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Webhook do Asaas para baixa automática de faturas SaaS e controle de inadimplência.
 * Configure a URL /api/webhooks/asaas no painel do Asaas e (opcional) ASAAS_WEBHOOK_TOKEN na Vercel.
 */
export async function POST(request: Request) {
  const tokenEsperado = process.env.ASAAS_WEBHOOK_TOKEN;
  if (tokenEsperado) {
    const recebido = request.headers.get("asaas-access-token");
    if (recebido !== tokenEsperado) {
      return NextResponse.json({ ok: false, erro: "Token inválido." }, { status: 401 });
    }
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
