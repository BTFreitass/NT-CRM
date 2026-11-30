/**
 * Score do lead (0–100). Função pura.
 * - Dados preenchidos (até 50): telefone 10, e-mail 10, CPF 10, renda 10, empreendimento 5,
 *   perfil (nascimento, profissão ou estado civil) 5.
 * - Interações nos últimos 7 dias (até 20): 5 pontos cada.
 * - Visita realizada: 30.
 */
export type EntradaScore = {
  telefone?: string | null;
  email?: string | null;
  cpf?: string | null;
  rendaFamiliar?: unknown;
  empreendimentoId?: string | null;
  nascimento?: Date | string | null;
  profissao?: string | null;
  estadoCivil?: string | null;
  interacoes: { criadoEm: Date | string; tipo: string }[];
};

const preenchido = (v: unknown) => v !== null && v !== undefined && String(v).trim() !== "";

export function calcularScore(e: EntradaScore, agora: Date = new Date()): number {
  let pontos = 0;
  if (preenchido(e.telefone)) pontos += 10;
  if (preenchido(e.email)) pontos += 10;
  if (preenchido(e.cpf)) pontos += 10;
  if (preenchido(e.rendaFamiliar) && Number(e.rendaFamiliar) > 0) pontos += 10;
  if (preenchido(e.empreendimentoId)) pontos += 5;
  if (preenchido(e.nascimento) || preenchido(e.profissao) || preenchido(e.estadoCivil)) pontos += 5;

  const limite = agora.getTime() - 7 * 86_400_000;
  const recentes = e.interacoes.filter((i) => new Date(i.criadoEm).getTime() >= limite).length;
  pontos += Math.min(20, recentes * 5);

  if (e.interacoes.some((i) => i.tipo === "VISITA")) pontos += 30;

  return Math.max(0, Math.min(100, pontos));
}
