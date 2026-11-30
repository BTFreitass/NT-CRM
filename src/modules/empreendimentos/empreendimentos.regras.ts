import type { SituacaoUnidade } from "@/generated/prisma/enums";

/** Gera os números de unidade de um lote: (1, 3, "", 2) → ["01","02","03"]. */
export function gerarNumeros(inicio: number, fim: number, prefixo = "", digitos = 2): string[] {
  if (!Number.isInteger(inicio) || !Number.isInteger(fim) || inicio < 0 || fim < inicio) return [];
  return Array.from({ length: fim - inicio + 1 }, (_, i) => `${prefixo}${String(inicio + i).padStart(digitos, "0")}`);
}

export const SITUACOES_UNIDADE: { id: SituacaoUnidade; nome: string; classe: string; cor: string }[] = [
  { id: "DISPONIVEL", nome: "Disponível", classe: "bg-green-600 text-white", cor: "#16a34a" },
  { id: "RESERVADA", nome: "Reservada", classe: "bg-yellow-400 text-yellow-950", cor: "#facc15" },
  { id: "VENDIDA", nome: "Vendida", classe: "bg-red-600 text-white", cor: "#dc2626" },
  { id: "EM_PROCESSO", nome: "Em processo", classe: "bg-blue-600 text-white", cor: "#2563eb" },
  { id: "BLOQUEADA", nome: "Bloqueada", classe: "bg-zinc-400 text-zinc-950 dark:bg-zinc-600 dark:text-white", cor: "#a1a1aa" },
];

export const NOME_SITUACAO_UNIDADE = Object.fromEntries(SITUACOES_UNIDADE.map((s) => [s.id, s.nome])) as Record<SituacaoUnidade, string>;

export type Totais = { unidades: number; percentualVendido: number } & Record<SituacaoUnidade, number>;

export function totaisEspelho(unidades: { situacao: SituacaoUnidade }[]): Totais {
  const t: Totais = { unidades: unidades.length, DISPONIVEL: 0, RESERVADA: 0, VENDIDA: 0, EM_PROCESSO: 0, BLOQUEADA: 0, percentualVendido: 0 };
  for (const u of unidades) t[u.situacao]++;
  t.percentualVendido = t.unidades ? Math.round((t.VENDIDA / t.unidades) * 1000) / 10 : 0;
  return t;
}
