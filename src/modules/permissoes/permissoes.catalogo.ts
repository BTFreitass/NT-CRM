export type EscopoGrupo = "GESTOR" | "IMOBILIARIA" | "CORRESPONDENTE";

export interface DefinicaoPermissao {
  chave: string;
  modulo: "Leads" | "Vendas & Estoque" | "Crédito & Repasses" | "Financeiro & Gestão";
  rotulo: string;
  descricao: string;
  escopos: EscopoGrupo[];
}

export const CATALOGO_PERMISSOES: DefinicaoPermissao[] = [
  // Leads
  {
    chave: "leads.ver_todos",
    modulo: "Leads",
    rotulo: "Visualizar todos os leads da equipe",
    descricao: "Ver leads atribuídos a outros corretores no mesmo escopo.",
    escopos: ["GESTOR", "IMOBILIARIA"],
  },
  {
    chave: "leads.criar",
    modulo: "Leads",
    rotulo: "Cadastrar novos leads",
    descricao: "Criar leads manualmente e registrar atendimentos.",
    escopos: ["GESTOR", "IMOBILIARIA"],
  },
  {
    chave: "leads.transferir",
    modulo: "Leads",
    rotulo: "Transferir e redistribuir leads",
    descricao: "Trocar o corretor responsável por um lead.",
    escopos: ["GESTOR", "IMOBILIARIA"],
  },
  {
    chave: "leads.importar_csv",
    modulo: "Leads",
    rotulo: "Importar planilhas CSV",
    descricao: "Subir bases de leads em lote com deduplicação.",
    escopos: ["GESTOR"],
  },

  // Vendas & Estoque
  {
    chave: "disponibilidade.ver",
    modulo: "Vendas & Estoque",
    rotulo: "Consultar espelho de vendas e tabelas",
    descricao: "Visualizar unidades disponíveis, valores e condições.",
    escopos: ["GESTOR", "IMOBILIARIA", "CORRESPONDENTE"],
  },
  {
    chave: "disponibilidade.bloquear",
    modulo: "Vendas & Estoque",
    rotulo: "Bloquear / liberar unidades",
    descricao: "Alterar situação manual de unidades no espelho.",
    escopos: ["GESTOR"],
  },
  {
    chave: "reservas.criar",
    modulo: "Vendas & Estoque",
    rotulo: "Criar reservas e propostas",
    descricao: "Reservar unidades disponíveis e gerar proposta PDF.",
    escopos: ["GESTOR", "IMOBILIARIA"],
  },
  {
    chave: "reservas.aprovar",
    modulo: "Vendas & Estoque",
    rotulo: "Aprovar / cancelar reservas",
    descricao: "Validar condições comerciais e aprovar vendas.",
    escopos: ["GESTOR", "IMOBILIARIA"],
  },
  {
    chave: "imoveis.gerenciar",
    modulo: "Vendas & Estoque",
    rotulo: "Gerenciar imóveis avulsos e vitrine",
    descricao: "Cadastrar, aprovar captações e publicar imóveis no XML.",
    escopos: ["GESTOR", "IMOBILIARIA"],
  },

  // Crédito & Repasses
  {
    chave: "precadastro.analisar",
    modulo: "Crédito & Repasses",
    rotulo: "Analisar pré-cadastros de crédito",
    descricao: "Consultar renda, FGTS, parecer bancário e chat interno.",
    escopos: ["GESTOR", "IMOBILIARIA", "CORRESPONDENTE"],
  },
  {
    chave: "precadastro.aprovar",
    modulo: "Crédito & Repasses",
    rotulo: "Aprovar / reprovar crédito bancário",
    descricao: "Emitir parecer final e avançar etapa de financiamento.",
    escopos: ["GESTOR", "CORRESPONDENTE"],
  },
  {
    chave: "repasse.gerenciar",
    modulo: "Crédito & Repasses",
    rotulo: "Movimentar kanban de repasses",
    descricao: "Atualizar etapas de contrato bancário, registro e liquidação.",
    escopos: ["GESTOR", "CORRESPONDENTE"],
  },
  {
    chave: "documentos.validar",
    modulo: "Crédito & Repasses",
    rotulo: "Aprovar ou recusar documentos",
    descricao: "Validar holerites, RG/CPF, extratos FGTS e certidões.",
    escopos: ["GESTOR", "CORRESPONDENTE"],
  },

  // Financeiro & Gestão
  {
    chave: "comissoes.ver",
    modulo: "Financeiro & Gestão",
    rotulo: "Visualizar comissões",
    descricao: "Consultar valores de comissão e histórico de vendas.",
    escopos: ["GESTOR", "IMOBILIARIA"],
  },
  {
    chave: "comissoes.pagar",
    modulo: "Financeiro & Gestão",
    rotulo: "Liberar comissões e fechar lotes",
    descricao: "Criar regras de comissão e aprovar lotes de pagamento.",
    escopos: ["GESTOR"],
  },
  {
    chave: "metas.gerenciar",
    modulo: "Financeiro & Gestão",
    rotulo: "Definir metas e gamificação",
    descricao: "Configurar metas mensais de VGV e acompanhar pódio.",
    escopos: ["GESTOR", "IMOBILIARIA"],
  },
  {
    chave: "relatorios.exportar",
    modulo: "Financeiro & Gestão",
    rotulo: "Acessar relatórios e exportar Excel",
    descricao: "Visualizar funil completo e baixar planilhas CSV.",
    escopos: ["GESTOR", "IMOBILIARIA", "CORRESPONDENTE"],
  },
  {
    chave: "equipe.gerenciar",
    modulo: "Financeiro & Gestão",
    rotulo: "Gerenciar usuários e grupos",
    descricao: "Criar grupos de permissão e organizar membros da equipe.",
    escopos: ["GESTOR", "IMOBILIARIA", "CORRESPONDENTE"],
  },
];

export function permissoesDisponiveisParaEscopo(escopo: EscopoGrupo): DefinicaoPermissao[] {
  return CATALOGO_PERMISSOES.filter((p) => p.escopos.includes(escopo));
}

export function filtrarPermissoesPermitidas(escopo: EscopoGrupo, chaves: string[]): string[] {
  const permitidas = new Set(permissoesDisponiveisParaEscopo(escopo).map((p) => p.chave));
  return Array.from(new Set(chaves.filter((c) => permitidas.has(c))));
}

export function usuarioTemPermissao(permissoesEfetivas: Iterable<string>, chave: string): boolean {
  for (const p of permissoesEfetivas) {
    if (p === chave) return true;
  }
  return false;
}
