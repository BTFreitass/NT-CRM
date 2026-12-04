import "server-only";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { ErroNegocio } from "@/lib/result";
import { escopoUsuario, type Contexto } from "@/lib/scope";
import { registrarDiferencas, registrarHistorico } from "@/modules/historico/historico.service";
import { trocarSenhaSchema, usuarioSchema } from "./usuarios.schema";

export const podeGerenciarUsuarios = (ctx: Contexto) =>
  ctx.perfil === "GESTOR" ||
  ctx.perfil === "COORDENADOR" ||
  ctx.perfil === "IMOBILIARIA" ||
  ctx.perfil === "CORRESPONDENTE";

export async function listarUsuarios(ctx: Contexto) {
  if (!podeGerenciarUsuarios(ctx)) throw new ErroNegocio("Sem permissão.");
  return prisma.usuario.findMany({
    where: escopoUsuario(ctx),
    select: {
      id: true,
      nome: true,
      email: true,
      telefone: true,
      creci: true,
      ativo: true,
      imobiliariaId: true,
      correspondenteId: true,
      imobiliaria: { select: { nomeFantasia: true } },
      perfis: { select: { perfil: true } },
      _count: { select: { leadsResponsavel: true } },
    },
    orderBy: [{ ativo: "desc" }, { nome: "asc" }],
  });
}

export async function opcoesCadastroUsuario(ctx: Contexto) {
  const [imobiliarias, correspondentes] = await Promise.all([
    prisma.imobiliaria.findMany({
      where: ctx.perfil === "GESTOR" ? { empresaId: ctx.empresaId } : { empresaId: ctx.empresaId, id: ctx.imobiliariaId ?? "__sem__" },
      select: { id: true, nomeFantasia: true },
      orderBy: { nomeFantasia: "asc" },
    }),
    ctx.perfil === "GESTOR"
      ? prisma.correspondente.findMany({ where: { empresaId: ctx.empresaId }, select: { id: true, razaoSocial: true }, orderBy: { razaoSocial: "asc" } })
      : ctx.perfil === "CORRESPONDENTE"
        ? prisma.correspondente.findMany({
            where: { empresaId: ctx.empresaId, id: ctx.correspondenteId ?? "__sem__" },
            select: { id: true, razaoSocial: true },
            orderBy: { razaoSocial: "asc" },
          })
        : Promise.resolve([]),
  ]);
  return { imobiliarias, correspondentes };
}

/** Cria ou edita usuário. Gestor: qualquer perfil da empresa. Imobiliária: só corretores da própria imobiliária. */
export async function salvarUsuario(ctx: Contexto, id: string | null, dados: unknown) {
  if (!podeGerenciarUsuarios(ctx)) throw new ErroNegocio("Sem permissão para cadastrar usuários.");
  const d = usuarioSchema.parse(dados);

  if (ctx.perfil === "IMOBILIARIA" || ctx.perfil === "COORDENADOR") {
    if (d.perfis.some((p) => p !== "CORRETOR")) throw new ErroNegocio("Seu perfil cadastra apenas corretores.");
    d.imobiliariaId = ctx.imobiliariaId;
    d.correspondenteId = null;
  }
  if (ctx.perfil === "CORRESPONDENTE") {
    if (!ctx.correspondenteId) throw new ErroNegocio("Seu usuário precisa estar vinculado a um correspondente.");
    if (d.perfis.some((p) => p !== "CORRESPONDENTE")) throw new ErroNegocio("O correspondente cadastra apenas membros da sua equipe (perfil Correspondente).");
    d.correspondenteId = ctx.correspondenteId;
    d.imobiliariaId = null;
  }
  if (d.imobiliariaId) {
    const ok = await prisma.imobiliaria.findFirst({ where: { id: d.imobiliariaId, empresaId: ctx.empresaId } });
    if (!ok) throw new ErroNegocio("Imobiliária inválida.");
  }
  if (d.correspondenteId) {
    const ok = await prisma.correspondente.findFirst({ where: { id: d.correspondenteId, empresaId: ctx.empresaId } });
    if (!ok) throw new ErroNegocio("Correspondente inválido.");
  }
  if (d.perfis.includes("IMOBILIARIA") && !d.imobiliariaId) throw new ErroNegocio("Usuário de imobiliária precisa estar ligado a uma imobiliária.");
  if (d.perfis.includes("CORRESPONDENTE") && !d.correspondenteId) throw new ErroNegocio("Usuário correspondente precisa estar ligado a uma empresa correspondente.");
  if (!id && !d.senha) throw new ErroNegocio("Defina uma senha inicial.");

  const emailEmUso = await prisma.usuario.findFirst({ where: { email: d.email, NOT: id ? { id } : undefined } });
  if (emailEmUso) throw new ErroNegocio("Este e-mail já está em uso por outro usuário.");

  const base = {
    nome: d.nome,
    email: d.email,
    telefone: d.telefone ?? null,
    creci: d.creci ?? null,
    imobiliariaId: d.imobiliariaId ?? null,
    correspondenteId: d.correspondenteId ?? null,
    ativo: d.ativo,
  };

  return prisma.$transaction(async (tx) => {
    if (!id) {
      const u = await tx.usuario.create({
        data: { ...base, empresaId: ctx.empresaId, senhaHash: await bcrypt.hash(d.senha!, 10), deveTrocarSenha: true, perfis: { create: d.perfis.map((perfil) => ({ perfil })) } },
      });
      await registrarHistorico(tx, ctx, "Usuario", u.id, "criado", null, `${u.nome} (${d.perfis.join(", ")})`);
      return u.id;
    }
    const atual = await tx.usuario.findFirst({ where: { ...escopoUsuario(ctx), id }, include: { perfis: true } });
    if (!atual) throw new ErroNegocio("Usuário não encontrado ou sem permissão.");
    if (ctx.perfil === "IMOBILIARIA" && atual.perfis.some((p) => p.perfil !== "CORRETOR")) throw new ErroNegocio("Você só edita corretores.");
    if (ctx.perfil === "CORRESPONDENTE" && atual.perfis.some((p) => p.perfil !== "CORRESPONDENTE")) throw new ErroNegocio("Você só edita membros da equipe do correspondente.");
    if (id === ctx.usuarioId && !d.ativo) throw new ErroNegocio("Você não pode desativar a si mesmo.");
    if (id === ctx.usuarioId && ctx.perfil === "GESTOR" && !d.perfis.includes("GESTOR")) throw new ErroNegocio("Você não pode remover o seu próprio perfil de gestor.");

    await registrarDiferencas(tx, ctx, "Usuario", id, { ...atual, perfis: atual.perfis.map((p) => p.perfil).sort().join(", ") }, { ...base, perfis: [...d.perfis].sort().join(", ") });
    const novaSenha = d.senha
      ? {
          senhaHash: await bcrypt.hash(d.senha, 10),
          // Senha definida por outra pessoa: o dono da conta troca no próximo acesso
          deveTrocarSenha: id !== ctx.usuarioId,
          falhasLogin: 0,
          bloqueadoAte: null,
        }
      : {};
    await tx.usuario.update({ where: { id }, data: { ...base, ...novaSenha } });
    if (d.senha) await registrarHistorico(tx, ctx, "Usuario", id, "senha", null, "redefinida");
    await tx.usuarioPerfil.deleteMany({ where: { usuarioId: id } });
    await tx.usuarioPerfil.createMany({ data: d.perfis.map((perfil) => ({ usuarioId: id, perfil })) });
    return id;
  });
}

/** Senhas que não podem ser escolhidas (padrão de demonstração, públicas no repositório). */
const SENHAS_PROIBIDAS = new Set(["ntcrm123", "12345678", "senha123"]);

export async function trocarSenha(ctx: Contexto, dados: unknown) {
  const d = trocarSenhaSchema.parse(dados);
  const u = await prisma.usuario.findUniqueOrThrow({ where: { id: ctx.usuarioId } });
  if (!(await bcrypt.compare(d.atual, u.senhaHash))) throw new ErroNegocio("Senha atual incorreta.");
  if (d.nova === d.atual) throw new ErroNegocio("A nova senha precisa ser diferente da atual.");
  if (SENHAS_PROIBIDAS.has(d.nova.toLowerCase())) throw new ErroNegocio("Escolha uma senha diferente da senha padrão do sistema.");
  await prisma.$transaction(async (tx) => {
    await tx.usuario.update({ where: { id: u.id }, data: { senhaHash: await bcrypt.hash(d.nova, 10), deveTrocarSenha: false } });
    await registrarHistorico(tx, ctx, "Usuario", u.id, "senha", null, "alterada pelo próprio usuário");
  });
}
