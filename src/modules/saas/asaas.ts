import "server-only";

export type ResultadoCobrancaAsaas = {
  modo: "ASAAS" | "SIMULACAO";
  asaasCustomerId?: string;
  asaasPaymentId?: string;
  linkPagamento: string;
};

/**
 * Cria cliente (se ainda não existir) e cobrança PIX/Boleto/Cartão no Asaas.
 * Se ASAAS_API_KEY não estiver definida, retorna cobrança em modo simulação.
 */
export async function criarCobrancaAsaas(params: {
  empresaNome: string;
  emailGestor: string;
  asaasCustomerIdAtual?: string | null;
  descricao: string;
  valor: number;
  vencimento: Date;
  referenciaExterna: string;
}): Promise<ResultadoCobrancaAsaas> {
  const apiKey = process.env.ASAAS_API_KEY;
  if (!apiKey) {
    return {
      modo: "SIMULACAO",
      linkPagamento: `https://cobranca.simulada.ntcrm/${params.referenciaExterna}`,
    };
  }

  const baseUrl = (process.env.ASAAS_BASE_URL || "https://sandbox.asaas.com/api/v3").replace(/\/$/, "");
  const headers = { access_token: apiKey, "Content-Type": "application/json" };

  let customerId = params.asaasCustomerIdAtual ?? undefined;
  if (!customerId) {
    const rCust = await fetch(`${baseUrl}/customers`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        name: params.empresaNome,
        email: params.emailGestor,
      }),
    });
    if (rCust.ok) {
      const cust = (await rCust.json()) as { id?: string };
      customerId = cust.id;
    }
  }

  if (!customerId) {
    return {
      modo: "SIMULACAO",
      linkPagamento: `https://cobranca.simulada.ntcrm/${params.referenciaExterna}`,
    };
  }

  const rPay = await fetch(`${baseUrl}/payments`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      customer: customerId,
      billingType: "UNDEFINED",
      value: params.valor,
      dueDate: params.vencimento.toISOString().slice(0, 10),
      description: params.descricao,
      externalReference: params.referenciaExterna,
    }),
  });

  if (!rPay.ok) {
    return {
      modo: "SIMULACAO",
      asaasCustomerId: customerId,
      linkPagamento: `https://cobranca.simulada.ntcrm/${params.referenciaExterna}`,
    };
  }

  const pay = (await rPay.json()) as { id?: string; invoiceUrl?: string; bankSlipUrl?: string };
  return {
    modo: "ASAAS",
    asaasCustomerId: customerId,
    asaasPaymentId: pay.id,
    linkPagamento: pay.invoiceUrl ?? pay.bankSlipUrl ?? `https://cobranca.simulada.ntcrm/${params.referenciaExterna}`,
  };
}
