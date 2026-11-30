import type { StatusPlantao } from "@/generated/prisma/enums";

export type ItemPlantao = {
  id: string;
  corretorId: string;
  empreendimentoId: string | null;
  status: StatusPlantao;
  posicao: number;
  checkInEm: Date;
};

/**
 * Escolhe o corretor da vez entre os plantonistas disponíveis.
 * Quando um empreendimento é informado, prioriza quem está no plantão daquele empreendimento
 * ou no plantão geral (empreendimentoId = null), sempre pela menor posição na fila.
 */
export function escolherCorretorDaVez<T extends ItemPlantao>(
  plantoes: T[],
  empreendimentoId?: string | null,
): T | null {
  const disponiveis = plantoes.filter((p) => {
    if (p.status !== "DISPONIVEL") return false;
    if (!empreendimentoId) return true;
    return p.empreendimentoId === null || p.empreendimentoId === empreendimentoId;
  });
  if (disponiveis.length === 0) return null;
  return [...disponiveis].sort((a, b) => {
    const espA = empreendimentoId && a.empreendimentoId === empreendimentoId ? 0 : 1;
    const espB = empreendimentoId && b.empreendimentoId === empreendimentoId ? 0 : 1;
    if (espA !== espB) return espA - espB;
    if (a.posicao !== b.posicao) return a.posicao - b.posicao;
    return a.checkInEm.getTime() - b.checkInEm.getTime();
  })[0];
}

export function proximaPosicao(plantoes: Pick<ItemPlantao, "posicao">[]): number {
  return plantoes.reduce((max, p) => Math.max(max, p.posicao), 0) + 1;
}
