import { NextResponse } from "next/server";
import { processarVencimentos } from "@/modules/automacoes/vencimentos.service";

export async function GET(request: Request) {
  const segredo = process.env.CRON_SECRET;
  if (segredo) {
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${segredo}`) {
      return NextResponse.json({ ok: false, erro: "Não autorizado." }, { status: 401 });
    }
  } else if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ ok: false, erro: "CRON_SECRET não configurado." }, { status: 500 });
  }

  const resultado = await processarVencimentos();
  return NextResponse.json({ ok: true, ...resultado });
}
