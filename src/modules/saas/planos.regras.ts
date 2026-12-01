export const LIMITE_ILIMITADO = 999_999;

export type DefinicaoPlano = {
  codigo: "teste" | "starter" | "profissional" | "ilimitado";
  nome: string;
  descricao: string;
  valorMensal: number;
  /** Preço normal de tabela após encerrar as 10 vagas de clientes fundadores. */
  valorNormalMensal?: number;
  limiteUsuarios: number;
  limiteLeads: number;
  limiteEmpreendimentos: number;
  limiteAnalisesIAMes: number;
  destaques: string[];
};

export function ehIlimitado(limite: number): boolean {
  return limite >= LIMITE_ILIMITADO;
}

export const PLANOS_SAAS: DefinicaoPlano[] = [
  {
    codigo: "teste",
    nome: "Trial (14 dias)",
    descricao: "Período gratuito para conhecer todos os módulos.",
    valorMensal: 0,
    limiteUsuarios: 10,
    limiteLeads: 500,
    limiteEmpreendimentos: 5,
    limiteAnalisesIAMes: 30,
    destaques: ["Até 10 usuários e 500 leads", "Até 5 empreendimentos", "30 análises de IA incluídas", "Todos os 6 painéis liberados"],
  },
  {
    codigo: "starter",
    nome: "Starter",
    descricao: "Para imobiliárias enxutas em crescimento (100% self-service).",
    valorMensal: 149,
    valorNormalMensal: 249,
    limiteUsuarios: 15,
    limiteLeads: 2_500,
    limiteEmpreendimentos: 10,
    limiteAnalisesIAMes: 300,
    destaques: ["Até 15 usuários e 2.500 leads", "Vitrine pública de imóveis inclusa", "300 análises de IA/mês + Roleta", "WhatsApp 1 clique + Proposta PDF"],
  },
  {
    codigo: "profissional",
    nome: "Profissional",
    descricao: "Operação completa com correspondente, PDV e pós-venda.",
    valorMensal: 349,
    valorNormalMensal: 499,
    limiteUsuarios: 50,
    limiteLeads: 15_000,
    limiteEmpreendimentos: 40,
    limiteAnalisesIAMes: 1_500,
    destaques: ["Até 50 usuários e 15.000 leads", "Match Inteligente + Metas/Gamificação", "1.500 análises de IA/mês + Portal Cliente", "Imóveis Avulsos + XML Portais"],
  },
  {
    codigo: "ilimitado",
    nome: "Ilimitado",
    descricao: "Tudo liberado sem cobrança por usuário ou módulo — menos de 1/3 do CV.",
    valorMensal: 599,
    valorNormalMensal: 899,
    limiteUsuarios: LIMITE_ILIMITADO,
    limiteLeads: LIMITE_ILIMITADO,
    limiteEmpreendimentos: LIMITE_ILIMITADO,
    limiteAnalisesIAMes: 4_000,
    destaques: [
      "Usuários, leads e obras ilimitados",
      "Site/Vitrine Pública + Match IA + Metas",
      "4.000 análises de IA/mês (uso justo)",
      "Zero taxa de implantação · Suporte prioritário",
    ],
  },
];

export function obterDefinicaoPlano(codigo: string): DefinicaoPlano {
  if (codigo === "enterprise") return PLANOS_SAAS[3];
  return PLANOS_SAAS.find((p) => p.codigo === codigo) ?? PLANOS_SAAS[0];
}

export function percentualUso(atual: number, limite: number): number {
  if (ehIlimitado(limite)) return 0;
  if (limite <= 0) return 100;
  return Math.min(100, Math.round((atual / limite) * 100));
}

/** Verifica se há fatura vencida além da tolerância (padrão: 7 dias) para bloqueio por inadimplência. */
export function deveBloquearPorInadimplencia(
  faturas: { status: string; vencimento: Date }[],
  agora = new Date(),
  diasTolerancia = 7,
): boolean {
  const limiteMs = agora.getTime() - diasTolerancia * 86_400_000;
  return faturas.some((f) => (f.status === "ABERTA" || f.status === "VENCIDA") && f.vencimento.getTime() < limiteMs);
}
