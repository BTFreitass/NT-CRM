export type CandidatoFila = {
  id: string;
  nome: string;
  empreendimentoId: string | null;
  origem: string | null;
  ativa: boolean;
  prioridade: number;
  membros: CandidatoMembro[];
};

export type CandidatoMembro = {
  id: string;
  corretorId: string;
  corretorNome?: string;
  imobiliariaId?: string | null;
  corretorAtivo?: boolean;
  ordem: number;
  ativo: boolean;
  recebidos: number;
  ultimoRecebidoEm: Date | null;
};

/**
 * Pontua quão específica é uma fila para o lead.
 * Retorna -1 quando a fila não casa com o empreendimento ou origem informados.
 * Especificidade: empreendimento (+2) + origem (+1).
 */
export function pontuarFila(
  fila: Pick<CandidatoFila, "empreendimentoId" | "origem" | "ativa">,
  alvo: { empreendimentoId?: string | null; origem?: string | null },
): number {
  if (!fila.ativa) return -1;
  if (fila.empreendimentoId && fila.empreendimentoId !== (alvo.empreendimentoId ?? null)) return -1;
  if (fila.origem && fila.origem.trim().toLowerCase() !== (alvo.origem ?? "").trim().toLowerCase()) return -1;
  return (fila.empreendimentoId ? 2 : 0) + (fila.origem ? 1 : 0);
}

/**
 * Escolhe o próximo corretor elegível na fila (round-robin justo):
 * quem nunca recebeu vai primeiro; depois quem recebeu há mais tempo; desempate por ordem.
 */
export function escolherProximoMembro<T extends CandidatoMembro>(membros: T[]): T | null {
  const elegiveis = membros.filter((m) => m.ativo && m.corretorAtivo !== false);
  if (elegiveis.length === 0) return null;
  return [...elegiveis].sort((a, b) => {
    const ta = a.ultimoRecebidoEm ? a.ultimoRecebidoEm.getTime() : -1;
    const tb = b.ultimoRecebidoEm ? b.ultimoRecebidoEm.getTime() : -1;
    if (ta !== tb) return ta - tb;
    if (a.ordem !== b.ordem) return a.ordem - b.ordem;
    return a.recebidos - b.recebidos;
  })[0];
}

/** Escolhe a fila mais específica com ao menos um corretor elegível. */
export function escolherFila<T extends CandidatoFila>(
  filas: T[],
  alvo: { empreendimentoId?: string | null; origem?: string | null },
): { fila: T; membro: CandidatoMembro } | null {
  const ordenadas = filas
    .map((fila) => ({ fila, pontos: pontuarFila(fila, alvo) }))
    .filter((x) => x.pontos >= 0)
    .sort((a, b) => b.pontos - a.pontos || b.fila.prioridade - a.fila.prioridade);

  for (const item of ordenadas) {
    const membro = escolherProximoMembro(item.fila.membros);
    if (membro) return { fila: item.fila, membro };
  }
  return null;
}
