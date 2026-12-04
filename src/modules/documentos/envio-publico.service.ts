import "server-only";
import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { escopoPreCadastro, type Contexto } from "@/lib/scope";
import { notificar, notificarLideranca } from "@/modules/notificacoes/notificacoes.service";
import { PAINEIS } from "@/lib/paineis";
import { DOCUMENTOS_PF, DOCUMENTOS_PJ, inferirCategoriaDocumento, type CategoriaDocumento } from "./catalogo-pf-pj";

export const CHECKLIST_CREDITO = DOCUMENTOS_PF;
export const CHECKLIST_CREDITO_PJ = DOCUMENTOS_PJ;

export async function gerarLinkEnvioDocumentos(ctx: Contexto, preCadastroId: string) {
  const pre = await prisma.preCadastro.findFirst({
    where: { AND: [escopoPreCadastro(ctx), { id: preCadastroId }] },
    select: { id: true },
  });
  if (!pre) return { ok: false as const, erro: "Pré-cadastro não encontrado." };

  const existente = await prisma.envioDocumentoToken.findFirst({
    where: {
      empresaId: ctx.empresaId,
      preCadastroId,
      ativo: true,
      expiraEm: { gt: new Date() },
    },
    select: { token: true },
  });
  if (existente) return { ok: true as const, token: existente.token };

  const token = randomBytes(16).toString("hex");
  const expiraEm = new Date(Date.now() + 15 * 86_400_000); // 15 dias
  await prisma.envioDocumentoToken.create({
    data: { empresaId: ctx.empresaId, preCadastroId, token, expiraEm },
  });
  return { ok: true as const, token };
}

export async function obterEnvioPorToken(token: string) {
  const reg = await prisma.envioDocumentoToken.findUnique({
    where: { token },
    include: { empresa: { select: { nome: true, slug: true } } },
  });
  if (!reg || !reg.ativo || reg.expiraEm < new Date()) return null;

  const [pre, docs] = await Promise.all([
    prisma.preCadastro.findUnique({
      where: { id: reg.preCadastroId },
      select: {
        id: true,
        corretorId: true,
        pessoa: { select: { nome: true, tipoPessoa: true } },
        empreendimento: { select: { nome: true } },
      },
    }),
    prisma.documento.findMany({
      where: { empresaId: reg.empresaId, entidade: "PreCadastro", entidadeId: reg.preCadastroId },
      select: { id: true, tipo: true, categoriaPessoa: true, nomeArquivo: true, status: true, criadoEm: true },
      orderBy: { criadoEm: "desc" },
    }),
  ]);
  if (!pre) return null;

  return { token: reg.token, empresa: reg.empresa, preCadastro: pre, documentos: docs };
}

export async function registrarDocumentoPublico(
  token: string,
  dados: { tipo: string; categoriaPessoa?: CategoriaDocumento; nomeArquivo: string; url: string; mimeType?: string; tamanho?: number },
) {
  const info = await obterEnvioPorToken(token);
  if (!info) return { ok: false as const, erro: "Link inválido ou expirado." };
  if (!dados.tipo || !dados.nomeArquivo || !dados.url) {
    return { ok: false as const, erro: "Selecione o tipo e o arquivo para enviar." };
  }

  const categoriaPessoa: CategoriaDocumento =
    dados.categoriaPessoa === "PF" || dados.categoriaPessoa === "PJ" || dados.categoriaPessoa === "PROCESSO"
      ? dados.categoriaPessoa
      : inferirCategoriaDocumento(dados.tipo);

  await prisma.$transaction(async (tx) => {
    const tokReg = await tx.envioDocumentoToken.findUniqueOrThrow({ where: { token }, select: { empresaId: true } });
    await tx.documento.create({
      data: {
        empresaId: tokReg.empresaId,
        entidade: "PreCadastro",
        entidadeId: info.preCadastro.id,
        categoriaPessoa,
        tipo: dados.tipo,
        nomeArquivo: dados.nomeArquivo.slice(0, 180),
        url: dados.url.slice(0, 300_000),
        mimeType: dados.mimeType ?? "application/octet-stream",
        tamanho: dados.tamanho ?? null,
        enviadoPorId: info.preCadastro.corretorId,
      },
    });
    await notificar(tx, {
      empresaId: tokReg.empresaId,
      usuarioId: info.preCadastro.corretorId,
      titulo: `Cliente enviou documento: ${dados.tipo}`,
      texto: `${info.preCadastro.pessoa.nome} enviou "${dados.nomeArquivo}" pelo link de documentos.`,
      link: `${PAINEIS.CORRETOR.rota}/pre-cadastros/${info.preCadastro.id}`,
    });
    await notificarLideranca(tx, {
      empresaId: tokReg.empresaId,
      excluirIds: [info.preCadastro.corretorId],
      titulo: `Documento enviado pelo cliente`,
      texto: `${info.preCadastro.pessoa.nome} enviou ${dados.tipo} (${info.preCadastro.empreendimento.nome}).`,
      linkGestor: `${PAINEIS.GESTOR.rota}/pre-cadastros/${info.preCadastro.id}`,
      linkCoordenador: `${PAINEIS.COORDENADOR.rota}/pre-cadastros/${info.preCadastro.id}`,
    });
  });

  return { ok: true as const };
}
