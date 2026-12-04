import "server-only";
import type { StatusAssinatura } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { ErroNegocio } from "@/lib/result";
import { obterDefinicaoPlano } from "./planos.regras";

export async function verificarSuperAdmin(usuarioId: string): Promise<boolean> {
  const u = await prisma.usuario.findUnique({
    where: { id: usuarioId },
    select: { superAdmin: true, email: true, ativo: true, deveTrocarSenha: true },
  });
  // Conta com senha padrão/pendente de troca não usa poderes de Super-Admin até trocar a senha
  if (!u || !u.ativo || u.deveTrocarSenha) return false;
  if (u.superAdmin) return true;
  const listaEnv = (process.env.SUPER_ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return listaEnv.includes(u.email.toLowerCase());
}

export async function dadosSuperAdmin(usuarioId: string) {
  if (!(await verificarSuperAdmin(usuarioId))) {
    throw new ErroNegocio("Acesso exclusivo do Super-Admin do SaaS.");
  }

  const empresas = await prisma.empresa.findMany({
    include: {
      _count: { select: { usuarios: true, leads: true, empreendimentos: true, reservas: true } },
      faturasSaaS: { orderBy: { vencimento: "desc" }, take: 3 },
    },
    orderBy: { criadoEm: "desc" },
  });

  const mrr = empresas
    .filter((e) => e.ativa && e.statusAssinatura === "ATIVA")
    .reduce((acc, e) => acc + Number(e.valorMensal), 0);

  return {
    mrr,
    totalEmpresas: empresas.length,
    empresasAtivas: empresas.filter((e) => e.ativa).length,
    totalUsuarios: empresas.reduce((acc, e) => acc + e._count.usuarios, 0),
    totalLeads: empresas.reduce((acc, e) => acc + e._count.leads, 0),
    empresas,
  };
}

export async function atualizarEmpresaSuperAdmin(
  usuarioId: string,
  empresaId: string,
  dados: { plano?: string; ativa?: boolean; statusAssinatura?: StatusAssinatura; bloqueadaMotivo?: string | null },
) {
  if (!(await verificarSuperAdmin(usuarioId))) {
    throw new ErroNegocio("Acesso exclusivo do Super-Admin do SaaS.");
  }
  const empresa = await prisma.empresa.findUnique({ where: { id: empresaId } });
  if (!empresa) throw new ErroNegocio("Empresa não encontrada.");

  const planoDef = dados.plano ? obterDefinicaoPlano(dados.plano) : null;
  await prisma.empresa.update({
    where: { id: empresaId },
    data: {
      ...(planoDef
        ? {
            plano: planoDef.codigo,
            limiteUsuarios: planoDef.limiteUsuarios,
            limiteLeads: planoDef.limiteLeads,
            limiteEmpreendimentos: planoDef.limiteEmpreendimentos,
            valorMensal: planoDef.valorMensal,
          }
        : {}),
      ...(dados.ativa !== undefined ? { ativa: dados.ativa } : {}),
      ...(dados.statusAssinatura ? { statusAssinatura: dados.statusAssinatura } : {}),
      ...(dados.bloqueadaMotivo !== undefined ? { bloqueadaMotivo: dados.bloqueadaMotivo } : {}),
    },
  });
}
