import { NextResponse } from "next/server";
import { gerarFeedXmlDaEmpresa } from "@/modules/imoveis/imoveis.service";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const xml = await gerarFeedXmlDaEmpresa(slug);
  if (!xml) {
    return new NextResponse("Empresa não encontrada.", { status: 404 });
  }
  return new NextResponse(xml, {
    status: 200,
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
