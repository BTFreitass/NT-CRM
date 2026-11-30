import "server-only";

export type DadosEmail = {
  para: string;
  assunto: string;
  html: string;
  texto?: string;
};

/**
 * Envio de e-mail transacional via Resend (https://resend.com).
 * Se RESEND_API_KEY não estiver configurada, registra o envio no log do servidor (modo desenvolvimento).
 */
export async function enviarEmail(dados: DadosEmail): Promise<{ ok: boolean; provedor: "RESEND" | "CONSOLE"; id?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "NT CRM <no-reply@ntcrm.com.br>";

  if (!apiKey) {
    console.info(`[e-mail/console] Para: ${dados.para} · Assunto: ${dados.assunto} · Texto: ${dados.texto ?? "(html)"}`);
    return { ok: true, provedor: "CONSOLE" };
  }

  try {
    const resp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [dados.para],
        subject: dados.assunto,
        html: dados.html,
        text: dados.texto,
      }),
    });
    if (!resp.ok) {
      console.error("[e-mail/resend] erro HTTP:", resp.status);
      return { ok: false, provedor: "RESEND" };
    }
    const json = (await resp.json()) as { id?: string };
    return { ok: true, provedor: "RESEND", id: json.id };
  } catch (e) {
    console.error("[e-mail/resend] falha de rede:", e);
    return { ok: false, provedor: "RESEND" };
  }
}
