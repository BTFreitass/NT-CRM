/** Regras de comissão. Funções puras. */
export type RegraComissao = {
  id: string;
  empreendimentoId: string | null;
  imobiliariaId: string | null;
  corretorId: string | null;
  percentualImobiliaria: number;
  percentualCorretor: number;
  criadoEm: Date;
};
export type AlvoComissao = { empreendimentoId: string; imobiliariaId: string | null; corretorId: string | null };

/** Pontuação de especificidade: corretor (4) > imobiliária (2) > empreendimento (1) > geral (0). */
export function especificidade(r: Pick<RegraComissao, "empreendimentoId" | "imobiliariaId" | "corretorId">) {
  return (r.corretorId ? 4 : 0) + (r.imobiliariaId ? 2 : 0) + (r.empreendimentoId ? 1 : 0);
}

/** Escolhe a regra mais específica que se aplica à venda (empate: a mais recente). */
export function escolherRegra<T extends RegraComissao>(regras: T[], alvo: AlvoComissao): T | null {
  const aplicaveis = regras.filter(
    (r) =>
      (!r.empreendimentoId || r.empreendimentoId === alvo.empreendimentoId) &&
      (!r.imobiliariaId || r.imobiliariaId === alvo.imobiliariaId) &&
      (!r.corretorId || r.corretorId === alvo.corretorId),
  );
  if (!aplicaveis.length) return null;
  return aplicaveis.sort((a, b) => especificidade(b) - especificidade(a) || b.criadoEm.getTime() - a.criadoEm.getTime())[0];
}

export type LinhaComissao = { beneficiario: "IMOBILIARIA" | "CORRETOR"; percentual: number; valor: number };

/** Calcula as comissões da venda pela regra: uma linha para a imobiliária e outra para o corretor. */
export function calcularComissoes(valorBase: number, regra: Pick<RegraComissao, "percentualImobiliaria" | "percentualCorretor">, alvo: Pick<AlvoComissao, "imobiliariaId" | "corretorId">): LinhaComissao[] {
  const linhas: LinhaComissao[] = [];
  const centavos = (p: number) => Math.round(valorBase * p) / 100; // valorBase * p% em reais, arredondado ao centavo
  if (alvo.imobiliariaId && regra.percentualImobiliaria > 0) linhas.push({ beneficiario: "IMOBILIARIA", percentual: regra.percentualImobiliaria, valor: centavos(regra.percentualImobiliaria) });
  if (alvo.corretorId && regra.percentualCorretor > 0) linhas.push({ beneficiario: "CORRETOR", percentual: regra.percentualCorretor, valor: centavos(regra.percentualCorretor) });
  return linhas;
}
