/** Campos que uma situação de LEAD pode exigir. Pura, usada no servidor e no formulário. */
export const CAMPOS_LEAD = {
  telefone: "Telefone",
  email: "E-mail",
  cpf: "CPF",
  rendaFamiliar: "Renda familiar",
  nascimento: "Data de nascimento",
  estadoCivil: "Estado civil",
  profissao: "Profissão",
  cep: "CEP",
  endereco: "Endereço",
  empreendimentoId: "Empreendimento",
  corretorId: "Corretor responsável",
  midia: "Mídia",
  motivoPerda: "Motivo da perda",
} as const;

export type CampoLead = keyof typeof CAMPOS_LEAD;

const DA_PESSOA = new Set<CampoLead>(["telefone", "email", "cpf", "rendaFamiliar", "nascimento", "estadoCivil", "profissao", "cep", "endereco"]);

type LeadComPessoa = Record<string, unknown> & { pessoa: Record<string, unknown> };

const vazio = (v: unknown) => v === null || v === undefined || (typeof v === "string" && v.trim() === "");

/** Lista (em texto) os campos obrigatórios que estão vazios no lead. */
export function camposFaltando(lead: LeadComPessoa, obrigatorios: string[]): string[] {
  return obrigatorios
    .filter((c): c is CampoLead => c in CAMPOS_LEAD)
    .filter((c) => vazio(DA_PESSOA.has(c) ? lead.pessoa[c] : lead[c]))
    .map((c) => CAMPOS_LEAD[c]);
}

export function mensagemCamposFaltando(situacao: string, faltando: string[]) {
  return `Para mover para "${situacao}", preencha: ${faltando.join(", ")}.`;
}
