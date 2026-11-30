/** Conversões do funil: % de cada etapa sobre a anterior e sobre a primeira. Pura. */
export type EtapaFunil = { chave: string; nome: string; quantidade: number; valor?: number };

export function calcularConversoes(etapas: EtapaFunil[]) {
  const primeira = etapas[0]?.quantidade ?? 0;
  return etapas.map((e, i) => {
    const anterior = i === 0 ? e.quantidade : etapas[i - 1].quantidade;
    return {
      ...e,
      daAnterior: i === 0 ? 100 : anterior ? Math.round((e.quantidade / anterior) * 1000) / 10 : 0,
      doTotal: primeira ? Math.round((e.quantidade / primeira) * 1000) / 10 : 0,
    };
  });
}
