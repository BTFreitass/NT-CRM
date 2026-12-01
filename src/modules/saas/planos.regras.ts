export const LIMITE_ILIMITADO = 999_999;

export type DefinicaoPlano = {
  codigo: "teste" | "starter" | "profissional" | "ilimitado";
  nome: string;
  descricao: string;
  valorMensal: number;
  limiteUsuarios: number;
  limiteLeads: number;
  limiteEmpreendimentos: number;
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
    destaques: ["Até 10 usuários", "Até 500 leads", "Até 5 empreendimentos", "Todos os 6 painéis liberados"],
  },
  {
    codigo: "starter",
    nome: "Starter",
    descricao: "Para imobiliárias enxutas em crescimento.",
    valorMensal: 299,
    limiteUsuarios: 15,
    limiteLeads: 2_500,
    limiteEmpreendimentos: 10,
    destaques: ["Até 15 usuários", "Até 2.500 leads", "Até 10 empreendimentos", "Roleta de leads + Webhooks"],
  },
  {
    codigo: "profissional",
    nome: "Profissional",
    descricao: "Operação completa com correspondente, PDV e pós-venda.",
    valorMensal: 599,
    limiteUsuarios: 50,
    limiteLeads: 15_000,
    limiteEmpreendimentos: 40,
    destaques: ["Até 50 usuários", "Até 15.000 leads", "Até 40 empreendimentos", "Portal do Cliente + Assistência + IA"],
  },
  {
    codigo: "ilimitado",
    nome: "Ilimitado",
    descricao: "Tudo liberado sem cobrança por usuário ou módulo — muito abaixo do CV.",
    valorMensal: 899,
    limiteUsuarios: LIMITE_ILIMITADO,
    limiteLeads: LIMITE_ILIMITADO,
    limiteEmpreendimentos: LIMITE_ILIMITADO,
    destaques: [
      "Usuários, leads e obras ilimitados",
      "Sem taxa de implantação",
      "Todos os 6 painéis + IA + XML Portais",
      "Suporte prioritário + integrações",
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
