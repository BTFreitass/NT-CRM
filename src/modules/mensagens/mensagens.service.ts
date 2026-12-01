import "server-only";
import { prisma } from "@/lib/prisma";
import { ErroNegocio } from "@/lib/result";
import type { Contexto } from "@/lib/scope";
import { PAINEIS } from "@/lib/paineis";
import { notificar } from "@/modules/notificacoes/notificacoes.service";
import { exigirAcessoEntidade } from "@/modules/documentos/documentos.service";

export type EntidadeChat = "PreCadastro" | "Reserva" | "Repasse";
const ROTA = { PreCadastro: "pre-cadastros", Reserva: "reservas", Repasse: "repasses" } as const;
const NOME = { PreCadastro: "pré-cadastro", Reserva: "reserva", Repasse: "repasse" } as const;

export async function listarMensagens(ctx: Contexto, entidade: EntidadeChat, entidadeId: string) {
  await exigirAcessoEntidade(ctx, entidade, entidadeId);
  return prisma.mensagem.findMany({
    where: { empresaId: ctx.empresaId, entidade, entidadeId },
    include: { autor: { select: { id: true, nome: true, perfis: { select: { perfil: true } } } } },
    orderBy: { criadoEm: "asc" },
    take: 500,
  });
}

/** Participantes do registro: corretor responsável, usuários do correspondente e gestores. */
async function participantes(ctx: Contexto, entidade: EntidadeChat, id: string) {
  let corretorId: string | null = null;
  let correspondenteId: string | null = null;
  let titulo = "";
  if (entidade === "PreCadastro") {
    const p = await prisma.preCadastro.findUniqueOrThrow({ where: { id }, include: { pessoa: { select: { nome: true } } } });
    corretorId = p.corretorId;
    correspondenteId = p.correspondenteId;
    titulo = p.pessoa.nome;
  } else if (entidade === "Reserva") {
    const r = await prisma.reserva.findUniqueOrThrow({ where: { id }, include: { pessoa: { select: { nome: true } }, preCadastro: { select: { correspondenteId: true } } } });
    corretorId = r.corretorId;
    correspondenteId = r.preCadastro?.correspondenteId ?? null;
    titulo = r.pessoa.nome;
  } else {
    const r = await prisma.repasse.findUniqueOrThrow({ where: { id }, include: { reserva: { include: { pessoa: { select: { nome: true } } } } } });
    corretorId = r.reserva.corretorId;
    correspondenteId = r.correspondenteId;
    titulo = r.reserva.pessoa.nome;
  }
  const usuarios = await prisma.usuario.findMany({
    where: {
      empresaId: ctx.empresaId,
      ativo: true,
      OR: [
        ...(corretorId ? [{ id: corretorId }] : []),
        ...(correspondenteId ? [{ correspondenteId }] : []),
        { perfis: { some: { perfil: { in: ["GESTOR" as const, "COORDENADOR" as const] } } } },
      ],
    },
    select: { id: true, correspondenteId: true, perfis: { select: { perfil: true } } },
  });
  return { usuarios, corretorId, correspondenteId, titulo };
}

export async function enviarMensagem(ctx: Contexto, entidade: EntidadeChat, entidadeId: string, texto: string) {
  const t = texto.trim();
  if (!t) throw new ErroNegocio("Escreva a mensagem.");
  if (t.length > 4000) throw new ErroNegocio("Mensagem muito longa.");
  await exigirAcessoEntidade(ctx, entidade, entidadeId);
  const { usuarios, corretorId, correspondenteId, titulo } = await participantes(ctx, entidade, entidadeId);
  return prisma.$transaction(async (tx) => {
    const m = await tx.mensagem.create({ data: { empresaId: ctx.empresaId, entidade, entidadeId, autorId: ctx.usuarioId, texto: t } });
    for (const u of usuarios) {
      if (u.id === ctx.usuarioId) continue;
      // Rota do painel em que o destinatário enxerga o registro
      const perfil =
        u.id === corretorId
          ? "CORRETOR"
          : correspondenteId && u.correspondenteId === correspondenteId
            ? "CORRESPONDENTE"
            : u.perfis.some((p) => p.perfil === "GESTOR")
              ? "GESTOR"
              : "COORDENADOR";
      await notificar(tx, {
        empresaId: ctx.empresaId,
        usuarioId: u.id,
        titulo: `Mensagem no ${NOME[entidade]} de ${titulo}`,
        texto: t.length > 120 ? `${t.slice(0, 117)}…` : t,
        link: `${PAINEIS[perfil].rota}/${ROTA[entidade]}/${entidadeId}`,
      });
    }
    return m;
  });
}

/** Mensagens no formato usado pelo componente de chat. */
export async function mensagensParaChat(ctx: Contexto, entidade: EntidadeChat, entidadeId: string) {
  return (await listarMensagens(ctx, entidade, entidadeId)).map((m) => ({
    id: m.id,
    texto: m.texto,
    autor: m.autor.nome,
    autorId: m.autor.id,
    perfil: m.autor.perfis.some((p) => p.perfil === "CORRESPONDENTE") ? "Correspondente" : m.autor.perfis.some((p) => p.perfil === "GESTOR") ? "Gestor" : "Corretor",
    criadoEm: m.criadoEm.toISOString(),
  }));
}
