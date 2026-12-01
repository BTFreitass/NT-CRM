export type TipoCandidatoMatch = "LANCAMENTO" | "AVULSO";

export interface CandidatoImovelMatch {
  id: string;
  tipo: TipoCandidatoMatch;
  titulo: string;
  subtitulo: string;
  valor: number;
  empreendimentoId?: string | null;
  cidade?: string | null;
  bairro?: string | null;
  quartos?: number | null;
  areaM2?: number | null;
}

export interface PerfilLeadMatch {
  rendaFamiliar: number | null;
  empreendimentoId?: string | null;
  cidade?: string | null;
  bairro?: string | null;
}

export interface ResultadoMatchImovel extends CandidatoImovelMatch {
  scoreMatch: number;
  parcelaEstimada: number;
  entradaEstimada: number;
  comprometimentoRenda: number | null;
  motivos: string[];
}

const TAXA_ANUAL_PADRAO = 0.095; // 9,5% a.a. (média financiamento habitacional BR)
const PRAZO_MESES_PADRAO = 360;
const PERCENTUAL_FINANCIADO = 0.8;
const LIMITE_COMPROMETIMENTO = 0.3;

function fatorPrice(taxaAnual = TAXA_ANUAL_PADRAO, meses = PRAZO_MESES_PADRAO): number {
  const i = taxaAnual / 12;
  const pow = Math.pow(1 + i, meses);
  return (i * pow) / (pow - 1);
}

/** Estima a parcela mensal (80% financiado em 360 meses, tabela Price) para o valor do imóvel. */
export function calcularParcelaEstimada(valorImovel: number): number {
  if (!Number.isFinite(valorImovel) || valorImovel <= 0) return 0;
  const financiado = valorImovel * PERCENTUAL_FINANCIADO;
  return Math.round(financiado * fatorPrice());
}

/** Calcula o valor máximo de imóvel suportado pela renda familiar (comprometimento de até 30%). */
export function calcularValorMaximoPorRenda(rendaFamiliar: number): number {
  if (!Number.isFinite(rendaFamiliar) || rendaFamiliar <= 0) return 0;
  const parcelaMaxima = rendaFamiliar * LIMITE_COMPROMETIMENTO;
  const valorMax = parcelaMaxima / (PERCENTUAL_FINANCIADO * fatorPrice());
  return Math.round(valorMax);
}

function norm(s?: string | null): string {
  return (s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

/** Ranqueia imóveis compatíveis com o perfil e a renda do lead (0 a 100%). */
export function ranquearMatchImoveis(
  perfil: PerfilLeadMatch,
  candidatos: CandidatoImovelMatch[],
  limite = 6,
): ResultadoMatchImovel[] {
  const renda = perfil.rendaFamiliar && perfil.rendaFamiliar > 0 ? perfil.rendaFamiliar : null;
  const valorMax = renda ? calcularValorMaximoPorRenda(renda) : null;
  const cidadeLead = norm(perfil.cidade);
  const bairroLead = norm(perfil.bairro);

  const avaliados = candidatos
    .filter((c) => Number.isFinite(c.valor) && c.valor > 0)
    .map<ResultadoMatchImovel>((c) => {
      const parcelaEstimada = calcularParcelaEstimada(c.valor);
      const entradaEstimada = Math.round(c.valor * (1 - PERCENTUAL_FINANCIADO));
      const comprometimentoRenda = renda ? Math.round((parcelaEstimada / renda) * 100) : null;

      let score = 0;
      const motivos: string[] = [];

      if (valorMax && renda) {
        if (c.valor <= valorMax * 0.85) {
          score += 70;
          motivos.push(`Parcela confortável (${comprometimentoRenda}% da renda)`);
        } else if (c.valor <= valorMax) {
          score += 60;
          motivos.push(`Cabe na renda (${comprometimentoRenda}% da renda)`);
        } else if (c.valor <= valorMax * 1.18) {
          score += 38;
          motivos.push("Viável com entrada maior ou composição");
        } else {
          score += 12;
          motivos.push("Acima do teto sugerido pela renda");
        }
      } else {
        score += 55;
        motivos.push("Disponível para apresentação");
      }

      if (perfil.empreendimentoId && c.empreendimentoId === perfil.empreendimentoId) {
        score += 25;
        motivos.push("Empreendimento de interesse");
      }

      if (cidadeLead && norm(c.cidade) === cidadeLead) {
        score += 12;
        motivos.push(`Mesma cidade (${c.cidade})`);
      }

      if (bairroLead && norm(c.bairro) === bairroLead) {
        score += 8;
        motivos.push(`Mesmo bairro (${c.bairro})`);
      }

      return {
        ...c,
        scoreMatch: Math.min(100, Math.max(0, score)),
        parcelaEstimada,
        entradaEstimada,
        comprometimentoRenda,
        motivos,
      };
    });

  avaliados.sort((a, b) => {
    if (b.scoreMatch !== a.scoreMatch) return b.scoreMatch - a.scoreMatch;
    return a.valor - b.valor;
  });

  return avaliados.slice(0, limite);
}
