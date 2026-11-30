import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import type { Perfil } from "@/generated/prisma/enums";
import { abrirArquivo } from "@/lib/storage";
import { documentoParaDownload } from "@/modules/documentos/documentos.service";

/** Download de documento: confere sessão e escopo; redireciona para URL assinada (Supabase) ou serve o arquivo local. */
export async function GET(req: NextRequest, { params }: RouteContext<"/api/documentos/[id]">) {
  const { id } = await params;
  const session = await auth();
  const u = session?.user;
  if (!u?.id) return NextResponse.json({ erro: "Faça login." }, { status: 401 });
  const perfil = (req.nextUrl.searchParams.get("perfil") as Perfil | null) ?? u.perfilAtivo ?? u.perfis[0];
  if (!perfil || !u.perfis.includes(perfil)) return NextResponse.json({ erro: "Sem permissão." }, { status: 403 });
  try {
    const d = await documentoParaDownload(
      { usuarioId: u.id, empresaId: u.empresaId, perfil, imobiliariaId: u.imobiliariaId, correspondenteId: u.correspondenteId },
      id,
    );
    if (!d) return NextResponse.json({ erro: "Documento não encontrado." }, { status: 404 });
    const arq = await abrirArquivo(d.url);
    if ("redirecionar" in arq) return NextResponse.redirect(arq.redirecionar);
    return new NextResponse(new Uint8Array(arq.conteudo), {
      headers: {
        "Content-Type": d.mimeType ?? "application/octet-stream",
        "Content-Disposition": `inline; filename="${encodeURIComponent(d.nomeArquivo)}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ erro: "Sem permissão." }, { status: 403 });
  }
}
