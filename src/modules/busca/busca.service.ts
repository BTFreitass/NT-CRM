import "server-only";
import { prisma } from "@/lib/prisma";
import { apenasDigitos } from "@/lib/format";
import { escopoEmpreendimento, escopoLead, type Contexto } from "@/lib/scope";
import { PAINEIS } from "@/lib/paineis";

export type ResultadoBusca = { tipo: "Lead" | "Pessoa" | "Empreendimento"; titulo: string; detalhe: string; href: string };

/** Busca global (Alt+G): leads, pessoas e empreendimentos dentro do escopo do perfil. */
export async function buscaGlobal(ctx: Contexto, termo: string): Promise<ResultadoBusca[]> {
  const q = termo.trim();
  if (q.length < 2) return [];
  const digitos = apenasDigitos(q);
  const base = PAINEIS[ctx.perfil].rota;

  const filtroPessoa = {
    OR: [
      { nome: { contains: q, mode: "insensitive" as const } },
      { email: { contains: q, mode: "insensitive" as const } },
      ...(digitos.length >= 4 ? [{ telefone: { contains: digitos } }, { cpf: { contains: digitos } }] : []),
    ],
  };

  const podeVerLeads = ["GESTOR", "IMOBILIARIA", "CORRETOR"].includes(ctx.perfil);
  const [leads, empreendimentos] = await Promise.all([
    podeVerLeads
      ? prisma.lead.findMany({
          where: { ...escopoLead(ctx), pessoa: filtroPessoa },
          include: { pessoa: true, situacao: true, empreendimento: { select: { nome: true } } },
          orderBy: { criadoEm: "desc" },
          take: 8,
        })
      : Promise.resolve([]),
    prisma.empreendimento.findMany({
      where: { ...escopoEmpreendimento(ctx), nome: { contains: q, mode: "insensitive" } },
      take: 5,
    }),
  ]);

  const resultados: ResultadoBusca[] = [];
  const pessoasVistas = new Set<string>();
  for (const l of leads) {
    resultados.push({
      tipo: "Lead",
      titulo: l.pessoa.nome,
      detalhe: `${l.situacao.nome}${l.empreendimento ? ` · ${l.empreendimento.nome}` : ""}`,
      href: `${base}/leads/${l.id}`,
    });
    if (!pessoasVistas.has(l.pessoaId)) {
      pessoasVistas.add(l.pessoaId);
      resultados.push({
        tipo: "Pessoa",
        titulo: l.pessoa.nome,
        detalhe: [l.pessoa.email, l.pessoa.telefone].filter(Boolean).join(" · ") || "sem contato",
        href: `${base}/leads/${l.id}?aba=dados`,
      });
    }
  }
  for (const e of empreendimentos) {
    resultados.push({
      tipo: "Empreendimento",
      titulo: e.nome,
      detalhe: `${e.cidade}/${e.uf}`,
      href: `${base}/disponibilidade?empreendimento=${e.id}`,
    });
  }
  return resultados;
}
