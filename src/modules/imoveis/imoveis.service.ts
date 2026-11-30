import "server-only";
import { z } from "zod";
import type { FinalidadeImovel, StatusImovelAvulso } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { ErroNegocio } from "@/lib/result";
import type { Contexto } from "@/lib/scope";
import { registrarHistorico } from "@/modules/historico/historico.service";
import { gerarXmlPortais } from "./xml";

const numOpc = z.preprocess((v) => (v === "" || v === undefined || v === null ? null : Number(String(v).replace(",", "."))), z.number().nonnegative().nullable());

const imovelSchema = z.object({
  codigo: z.string().trim().min(2, "Informe o código de referência (ex.: AP-101)."),
  titulo: z.string().trim().min(3, "Informe o título do anúncio."),
  tipo: z.string().trim().min(2, "Informe o tipo (Apartamento, Casa, Terreno...)."),
  finalidade: z.enum(["VENDA", "LOCACAO", "AMBOS"]).default("VENDA"),
  valorVenda: numOpc,
  valorLocacao: numOpc,
  condominio: numOpc,
  iptu: numOpc,
  areaUtil: numOpc,
  quartos: z.coerce.number().int().min(0).default(0),
  suites: z.coerce.number().int().min(0).default(0),
  banheiros: z.coerce.number().int().min(0).default(1),
  vagas: z.coerce.number().int().min(0).default(0),
  bairro: z.string().trim().min(2, "Informe o bairro."),
  cidade: z.string().trim().min(2, "Informe a cidade."),
  uf: z.string().trim().length(2, "Informe a UF com 2 letras.").transform((s) => s.toUpperCase()),
  endereco: z.preprocess((v) => (v === "" ? null : v), z.string().trim().nullable().optional()),
  cep: z.preprocess((v) => (v === "" ? null : v), z.string().trim().nullable().optional()),
  descricao: z.preprocess((v) => (v === "" ? null : v), z.string().trim().nullable().optional()),
  fotoCapaUrl: z.preprocess((v) => (v === "" ? null : v), z.string().trim().url("URL de foto inválida.").nullable().optional()),
  proprietarioNome: z.preprocess((v) => (v === "" ? null : v), z.string().trim().nullable().optional()),
  proprietarioTelefone: z.preprocess((v) => (v === "" ? null : v), z.string().trim().nullable().optional()),
  publicarPortais: z.boolean().default(true),
});

export async function listarImoveisAvulsos(ctx: Contexto) {
  const [empresa, imoveis] = await Promise.all([
    prisma.empresa.findUniqueOrThrow({ where: { id: ctx.empresaId }, select: { slug: true } }),
    prisma.imovelAvulso.findMany({
      where: { empresaId: ctx.empresaId },
      include: { captador: { select: { nome: true } } },
      orderBy: [{ status: "asc" }, { criadoEm: "desc" }],
      take: 200,
    }),
  ]);
  return { slug: empresa.slug, imoveis };
}

export async function criarImovelAvulso(ctx: Contexto, dados: unknown) {
  if (!["GESTOR", "IMOBILIARIA", "CORRETOR"].includes(ctx.perfil)) {
    throw new ErroNegocio("Sem permissão para captar imóveis.");
  }
  const d = imovelSchema.parse(dados);
  const existente = await prisma.imovelAvulso.findUnique({
    where: { empresaId_codigo: { empresaId: ctx.empresaId, codigo: d.codigo } },
  });
  if (existente) throw new ErroNegocio(`Já existe um imóvel com o código "${d.codigo}".`);

  return prisma.$transaction(async (tx) => {
    const im = await tx.imovelAvulso.create({
      data: {
        empresaId: ctx.empresaId,
        captadorId: ctx.usuarioId,
        codigo: d.codigo,
        titulo: d.titulo,
        tipo: d.tipo,
        finalidade: d.finalidade as FinalidadeImovel,
        valorVenda: d.valorVenda,
        valorLocacao: d.valorLocacao,
        condominio: d.condominio,
        iptu: d.iptu,
        areaUtil: d.areaUtil,
        quartos: d.quartos,
        suites: d.suites,
        banheiros: d.banheiros,
        vagas: d.vagas,
        bairro: d.bairro,
        cidade: d.cidade,
        uf: d.uf,
        endereco: d.endereco ?? null,
        cep: d.cep ?? null,
        descricao: d.descricao ?? null,
        fotoCapaUrl: d.fotoCapaUrl ?? null,
        proprietarioNome: d.proprietarioNome ?? null,
        proprietarioTelefone: d.proprietarioTelefone ?? null,
        publicarPortais: d.publicarPortais,
      },
    });
    await registrarHistorico(tx, ctx, "ImovelAvulso", im.id, "captado", null, `${im.codigo} · ${im.titulo}`);
    return im;
  });
}

export async function alterarStatusImovel(ctx: Contexto, id: string, status: StatusImovelAvulso) {
  if (!["GESTOR", "IMOBILIARIA"].includes(ctx.perfil)) throw new ErroNegocio("Sem permissão para alterar status do imóvel.");
  const atual = await prisma.imovelAvulso.findFirst({ where: { id, empresaId: ctx.empresaId } });
  if (!atual) throw new ErroNegocio("Imóvel não encontrado.");
  await prisma.$transaction(async (tx) => {
    await tx.imovelAvulso.update({ where: { id }, data: { status } });
    await registrarHistorico(tx, ctx, "ImovelAvulso", id, "status", atual.status, status);
  });
}

export async function gerarFeedXmlDaEmpresa(slug: string): Promise<string | null> {
  const empresa = await prisma.empresa.findUnique({ where: { slug }, select: { id: true, nome: true, ativa: true } });
  if (!empresa || !empresa.ativa) return null;

  const imoveis = await prisma.imovelAvulso.findMany({
    where: { empresaId: empresa.id, status: "DISPONIVEL", publicarPortais: true },
    orderBy: { atualizadoEm: "desc" },
    take: 500,
  });

  return gerarXmlPortais(
    empresa.nome,
    imoveis.map((i) => ({
      codigo: i.codigo,
      titulo: i.titulo,
      tipo: i.tipo,
      finalidade: i.finalidade,
      valorVenda: i.valorVenda ? Number(i.valorVenda) : null,
      valorLocacao: i.valorLocacao ? Number(i.valorLocacao) : null,
      condominio: i.condominio ? Number(i.condominio) : null,
      iptu: i.iptu ? Number(i.iptu) : null,
      areaUtil: i.areaUtil ? Number(i.areaUtil) : null,
      quartos: i.quartos,
      suites: i.suites,
      banheiros: i.banheiros,
      vagas: i.vagas,
      cep: i.cep,
      endereco: i.endereco,
      bairro: i.bairro,
      cidade: i.cidade,
      uf: i.uf,
      descricao: i.descricao,
      fotoCapaUrl: i.fotoCapaUrl,
    })),
  );
}
