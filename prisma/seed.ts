/**
 * Seed do NT CRM (Fase 1). Senha de todos os usuários: ntcrm123
 *
 * Por segurança, só cria os dados se o banco estiver VAZIO (sem empresas).
 * Para apagar tudo e recriar (somente em desenvolvimento): npm run db:seed:recriar
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type SituacaoUnidade, type TipoInteracao } from "../src/generated/prisma/client";
import { calcularScore } from "../src/modules/leads/score";
import { urlBanco } from "../src/lib/db-url";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: urlBanco("migracao") }) });

const SENHA = "ntcrm123";
const agora = new Date();
const dias = (n: number, hora = 10, minuto = 0) => {
  const d = new Date(agora);
  d.setDate(d.getDate() + n);
  d.setHours(hora, minuto, 0, 0);
  return d;
};

export const SITUACOES_LEAD: { nome: string; cor: string; prazoHoras?: number; finaliza?: boolean; cancela?: boolean; campos?: string[] }[] = [
  { nome: "Novo", cor: "#0ea5e9", prazoHoras: 2 },
  { nome: "Atendimento IA", cor: "#8b5cf6", prazoHoras: 24 },
  { nome: "Aguardando corretor", cor: "#f59e0b", prazoHoras: 4 },
  { nome: "Tentativa de contato 1", cor: "#fb923c", prazoHoras: 24 },
  { nome: "Tentativa de contato 2", cor: "#f97316", prazoHoras: 24 },
  { nome: "Em atendimento", cor: "#3b82f6", prazoHoras: 72 },
  { nome: "Visita agendada", cor: "#6366f1", prazoHoras: 168, campos: ["telefone"] },
  { nome: "Visita realizada", cor: "#14b8a6", prazoHoras: 72 },
  { nome: "Visita cancelada", cor: "#94a3b8" },
  { nome: "Pré-cadastro", cor: "#06b6d4", campos: ["cpf", "rendaFamiliar"] },
  { nome: "Com reserva", cor: "#eab308" },
  { nome: "Venda realizada", cor: "#16a34a", finaliza: true },
  { nome: "Perdido", cor: "#dc2626", cancela: true, campos: ["motivoPerda"] },
];

const LEADS: {
  nome: string;
  tel: string;
  email?: string;
  cpf?: string;
  renda?: number;
  situacao: string;
  origem: string;
  midia?: string;
  pdv?: string;
  corretor: 0 | 1;
  criadoHa: number;
  tags?: string[];
  profissao?: string;
  estadoCivil?: string;
  motivoPerda?: string;
}[] = [
  { nome: "Ana Paula Ribeiro", tel: "79991230001", email: "ana.ribeiro@email.com", situacao: "Novo", origem: "Site", midia: "Google", corretor: 0, criadoHa: 0, tags: ["MCMV"] },
  { nome: "Bruno Henrique Santos", tel: "79991230002", situacao: "Novo", origem: "Facebook Ads", midia: "Meta", corretor: 1, criadoHa: 0 },
  { nome: "Carla Menezes", tel: "79991230003", email: "carla.m@email.com", situacao: "Atendimento IA", origem: "Instagram", midia: "Meta", corretor: 0, criadoHa: 1 },
  { nome: "Diego Albuquerque", tel: "79991230004", situacao: "Aguardando corretor", origem: "Portal ZAP", midia: "Portal", corretor: 1, criadoHa: 1 },
  { nome: "Elaine Cristina Souza", tel: "79991230005", email: "elaine.souza@email.com", situacao: "Tentativa de contato 1", origem: "Site", midia: "Google", corretor: 0, criadoHa: 2 },
  { nome: "Fábio Nascimento", tel: "79991230006", situacao: "Tentativa de contato 2", origem: "WhatsApp", midia: "Orgânico", corretor: 1, criadoHa: 4 },
  { nome: "Gabriela Fontes", tel: "79991230007", email: "gabi.fontes@email.com", renda: 4200, situacao: "Em atendimento", origem: "Indicação", corretor: 0, criadoHa: 5, profissao: "Enfermeira", tags: ["MCMV", "1º imóvel"] },
  { nome: "Henrique Lima Barreto", tel: "79991230008", email: "henrique.lb@email.com", situacao: "Em atendimento", origem: "Facebook Ads", midia: "Meta", corretor: 1, criadoHa: 6 },
  { nome: "Isabela Prado", tel: "79991230009", email: "isa.prado@email.com", renda: 6500, situacao: "Visita agendada", origem: "Plantão", pdv: "Estande Vila Nova", corretor: 0, criadoHa: 7, estadoCivil: "Casada" },
  { nome: "João Victor Melo", tel: "79991230010", situacao: "Visita agendada", origem: "Instagram", midia: "Meta", corretor: 1, criadoHa: 8 },
  { nome: "Karina Oliveira Dantas", tel: "79991230011", email: "karina.od@email.com", cpf: "52998224725", renda: 5100, situacao: "Visita realizada", origem: "Site", midia: "Google", corretor: 0, criadoHa: 10, profissao: "Professora" },
  { nome: "Leonardo Campos", tel: "79991230012", email: "leo.campos@email.com", renda: 7800, situacao: "Visita realizada", origem: "Plantão", pdv: "Estande Vila Nova", corretor: 1, criadoHa: 11 },
  { nome: "Mariana Teles", tel: "79991230013", email: "mari.teles@email.com", situacao: "Visita cancelada", origem: "Portal ZAP", midia: "Portal", corretor: 0, criadoHa: 12 },
  { nome: "Nelson Araújo Filho", tel: "79991230014", email: "nelson.af@email.com", cpf: "11144477735", renda: 3900, situacao: "Pré-cadastro", origem: "Indicação", corretor: 1, criadoHa: 15, estadoCivil: "Solteiro", tags: ["FGTS"] },
  { nome: "Olívia Rezende", tel: "79991230015", email: "olivia.r@email.com", cpf: "39053344705", renda: 8800, situacao: "Pré-cadastro", origem: "Site", midia: "Google", corretor: 0, criadoHa: 16, profissao: "Advogada" },
  { nome: "Paulo Sérgio Matos", tel: "79991230016", email: "paulo.matos@email.com", cpf: "15350946056", renda: 6100, situacao: "Com reserva", origem: "Plantão", pdv: "Estande Vila Nova", corretor: 1, criadoHa: 20 },
  { nome: "Quitéria Alves", tel: "79991230017", email: "quiteria.a@email.com", cpf: "71428793860", renda: 4500, situacao: "Com reserva", origem: "Facebook Ads", midia: "Meta", corretor: 0, criadoHa: 22 },
  { nome: "Rafael Costa Pinto", tel: "79991230018", email: "rafael.cp@email.com", cpf: "86288366757", renda: 9200, situacao: "Venda realizada", origem: "Indicação", corretor: 1, criadoHa: 35 },
  { nome: "Sabrina Lopes", tel: "79991230019", email: "sabrina.l@email.com", situacao: "Perdido", origem: "Instagram", midia: "Meta", corretor: 0, criadoHa: 25, motivoPerda: "Comprou com outra construtora" },
  { nome: "Thiago Freire", tel: "79991230020", situacao: "Perdido", origem: "Portal ZAP", midia: "Portal", corretor: 1, criadoHa: 30, motivoPerda: "Sem renda para financiar" },
];

async function limpar() {
  // Ordem respeita as chaves estrangeiras.
  await prisma.$transaction([
    prisma.historico.deleteMany(),
    prisma.notificacao.deleteMany(),
    prisma.mensagem.deleteMany(),
    prisma.documento.deleteMany(),
    prisma.tarefa.deleteMany(),
    prisma.interacao.deleteMany(),
    prisma.lead.deleteMany(),
    prisma.tokenSenha.deleteMany(),
    prisma.usuarioPerfil.deleteMany(),
    prisma.usuario.deleteMany(),
    prisma.pessoa.deleteMany(),
    prisma.unidade.deleteMany(),
    prisma.bloco.deleteMany(),
    prisma.etapa.deleteMany(),
    prisma.empreendimentoImobiliaria.deleteMany(),
    prisma.empreendimentoCorrespondente.deleteMany(),
    prisma.empreendimento.deleteMany(),
    prisma.imobiliaria.deleteMany(),
    prisma.correspondente.deleteMany(),
    prisma.workflowSituacao.deleteMany(),
    prisma.empresa.deleteMany(),
  ]);
}

async function main() {
  const existentes = await prisma.empresa.count();
  if (existentes > 0) {
    if (!process.argv.includes("--recriar")) {
      console.log("Banco já tem dados: seed ignorado. Use --recriar para apagar e recriar (só em desenvolvimento).");
      return;
    }
    if (process.env.VERCEL_ENV === "production") throw new Error("--recriar não é permitido em produção.");
    await limpar();
  }
  const senhaHash = await bcrypt.hash(SENHA, 10);

  // ── Empresa (tenant) ──
  const empresa = await prisma.empresa.create({
    data: { nome: "NT Imobiliária", slug: "nt", tipo: "IMOBILIARIA", plano: "interno" },
  });
  const E = empresa.id;

  // ── Situações de lead ──
  const situacoes = new Map<string, string>();
  for (const [i, s] of SITUACOES_LEAD.entries()) {
    const criada = await prisma.workflowSituacao.create({
      data: {
        empresaId: E,
        processo: "LEAD",
        nome: s.nome,
        cor: s.cor,
        ordem: i,
        prazoHoras: s.prazoHoras,
        finaliza: s.finaliza ?? false,
        cancela: s.cancela ?? false,
        camposObrigatorios: s.campos ?? [],
      },
    });
    situacoes.set(s.nome, criada.id);
  }

  // ── Parceiros ──
  const imobiliaria = await prisma.imobiliaria.create({
    data: {
      empresaId: E,
      razaoSocial: "NT Negócios Imobiliários Ltda",
      nomeFantasia: "NT Imóveis",
      cnpj: "11222333000181",
      creci: "J-1234",
      email: "contato@ntimoveis.com.br",
      telefone: "7932110000",
    },
  });
  const correspondente = await prisma.correspondente.create({
    data: { empresaId: E, razaoSocial: "NT Crédito Imobiliário (CCA)", cnpj: "45723174000110", bancos: ["Caixa", "Banco do Brasil"] },
  });

  // ── Usuários ──
  const criarUsuario = (
    nome: string,
    email: string,
    perfis: ("GESTOR" | "IMOBILIARIA" | "CORRETOR" | "CORRESPONDENTE" | "PDV")[],
    extra: { imobiliariaId?: string; correspondenteId?: string; creci?: string; telefone?: string } = {},
  ) =>
    prisma.usuario.create({
      data: { empresaId: E, nome, email, senhaHash, ...extra, perfis: { create: perfis.map((perfil) => ({ perfil })) } },
    });

  await criarUsuario("Bruno Freitas", "gestor@ntcrm.com.br", ["GESTOR", "CORRETOR"], { telefone: "79999990000" });
  const gerente = await criarUsuario("Juliana Moraes", "imobiliaria@ntcrm.com.br", ["IMOBILIARIA"], {
    imobiliariaId: imobiliaria.id,
    telefone: "79999990001",
  });
  const corretores = [
    await criarUsuario("Carlos Eduardo Silva", "corretor1@ntcrm.com.br", ["CORRETOR"], {
      imobiliariaId: imobiliaria.id,
      creci: "12345-F",
      telefone: "79999990002",
    }),
    await criarUsuario("Fernanda Rocha", "corretor2@ntcrm.com.br", ["CORRETOR"], {
      imobiliariaId: imobiliaria.id,
      creci: "23456-F",
      telefone: "79999990003",
    }),
  ];
  await criarUsuario("Patrícia Gomes", "pdv@ntcrm.com.br", ["PDV"], { telefone: "79999990004" });
  await criarUsuario("Ricardo Tavares", "correspondente@ntcrm.com.br", ["CORRESPONDENTE"], {
    correspondenteId: correspondente.id,
  });

  // ── Empreendimento: 2 etapas, 4 quadras, 40 unidades ──
  const empreendimento = await prisma.empreendimento.create({
    data: {
      empresaId: E,
      nome: "Residencial Vila Nova",
      cidade: "Aracaju",
      uf: "SE",
      endereco: "Av. Melício Machado, 1500 — Aruana",
      statusObra: "Em obras",
      percentualObra: 42,
      previsaoEntrega: new Date("2028-06-30T12:00:00-03:00"),
      descricao: "Casas de 2 e 3 quartos em condomínio fechado, com área de lazer completa.",
      imobiliarias: { create: { imobiliariaId: imobiliaria.id } },
      correspondentes: { create: { correspondenteId: correspondente.id } },
    },
  });

  // 40 situações: 22 disponíveis, 6 reservadas, 7 vendidas, 3 em processo, 2 bloqueadas
  const mapa: SituacaoUnidade[] = [
    ...Array<SituacaoUnidade>(22).fill("DISPONIVEL"),
    ...Array<SituacaoUnidade>(6).fill("RESERVADA"),
    ...Array<SituacaoUnidade>(7).fill("VENDIDA"),
    ...Array<SituacaoUnidade>(3).fill("EM_PROCESSO"),
    ...Array<SituacaoUnidade>(2).fill("BLOQUEADA"),
  ];
  // Embaralhamento determinístico
  const ordem = mapa.map((s, i) => ({ s, k: (i * 37 + 11) % 41 })).sort((a, b) => a.k - b.k).map((x) => x.s);

  let idx = 0;
  for (const [ei, nomeEtapa] of ["Etapa 1", "Etapa 2"].entries()) {
    const etapa = await prisma.etapa.create({ data: { empresaId: E, empreendimentoId: empreendimento.id, nome: nomeEtapa, ordem: ei } });
    for (const [bi, quadra] of (ei === 0 ? ["Quadra A", "Quadra B"] : ["Quadra C", "Quadra D"]).entries()) {
      const bloco = await prisma.bloco.create({ data: { empresaId: E, etapaId: etapa.id, nome: quadra, ordem: bi } });
      await prisma.unidade.createMany({
        data: Array.from({ length: 10 }, (_, n) => {
          const situacao = ordem[idx++];
          const tres = n % 3 === 0;
          return {
            empresaId: E,
            blocoId: bloco.id,
            numero: String(n + 1).padStart(2, "0"),
            tipologia: tres ? "Casa 3 quartos" : "Casa 2 quartos",
            areaPrivativa: tres ? 68.5 : 54.2,
            areaTotal: tres ? 72.0 : 57.8,
            areaTerreno: tres ? 160 : 140,
            fracaoIdeal: 0.025,
            situacao,
            motivoBloqueio: situacao === "BLOQUEADA" ? "Reservada para permuta com o terreneiro" : null,
          };
        }),
      });
    }
  }

  // ── Leads com interações e tarefas ──
  const textos: Record<TipoInteracao, string[]> = {
    ANOTACAO: ["Cliente prefere casa de esquina.", "Quer usar FGTS na entrada.", "Pediu planta da casa de 3 quartos."],
    WHATSAPP: ["Enviei o book do empreendimento.", "Cliente respondeu que vai ver com a esposa.", "Mandei a simulação por WhatsApp."],
    LIGACAO: ["Liguei, não atendeu.", "Conversamos sobre renda e entrada.", "Retornou a ligação, quer visitar no sábado."],
    EMAIL: ["Enviei a tabela de preços por e-mail."],
    VISITA: ["Visitou o decorado com a família. Gostou da quadra B.", "Visita no estande, interesse na casa 3 quartos."],
    SMS: ["Lembrete da visita enviado."],
    TAREFA: ["Tarefa registrada."],
  };
  const situacaoComVisita = new Set(["Visita realizada", "Pré-cadastro", "Com reserva", "Venda realizada"]);

  for (const [i, l] of LEADS.entries()) {
    const corretor = corretores[l.corretor];
    const criadoEm = dias(-l.criadoHa, 9 + (i % 8), (i * 7) % 60);
    const pessoa = await prisma.pessoa.create({
      data: {
        empresaId: E,
        nome: l.nome,
        telefone: l.tel,
        email: l.email,
        cpf: l.cpf,
        rendaFamiliar: l.renda,
        profissao: l.profissao,
        estadoCivil: l.estadoCivil,
        cidade: "Aracaju",
        uf: "SE",
        criadoEm,
      },
    });

    const interacoes: { tipo: TipoInteracao; texto: string; criadoEm: Date }[] = [];
    const n = Math.min(4, Math.floor(l.criadoHa / 3) + (l.criadoHa > 0 ? 1 : 0));
    const tipos: TipoInteracao[] = ["LIGACAO", "WHATSAPP", "ANOTACAO", "EMAIL"];
    for (let k = 0; k < n; k++) {
      const tipo = tipos[(i + k) % tipos.length];
      const ha = Math.max(0, l.criadoHa - Math.round(((k + 1) * l.criadoHa) / (n + 1)));
      interacoes.push({ tipo, texto: textos[tipo][(i + k) % textos[tipo].length], criadoEm: dias(-ha, 11 + k, 15) });
    }
    if (situacaoComVisita.has(l.situacao)) {
      interacoes.push({ tipo: "VISITA", texto: textos.VISITA[i % 2], criadoEm: dias(-Math.max(1, Math.floor(l.criadoHa / 2)), 15) });
    }

    const score = calcularScore(
      { telefone: l.tel, email: l.email, cpf: l.cpf, rendaFamiliar: l.renda, empreendimentoId: empreendimento.id, profissao: l.profissao, estadoCivil: l.estadoCivil, interacoes },
      agora,
    );

    const lead = await prisma.lead.create({
      data: {
        empresaId: E,
        pessoaId: pessoa.id,
        empreendimentoId: empreendimento.id,
        corretorId: corretor.id,
        imobiliariaId: imobiliaria.id,
        situacaoId: situacoes.get(l.situacao)!,
        origem: l.origem,
        midia: l.midia,
        pdv: l.pdv,
        tags: l.tags ?? [],
        score,
        motivoPerda: l.motivoPerda,
        criadoEm,
        interacoes: { create: interacoes.map((x) => ({ ...x, empresaId: E, usuarioId: corretor.id })) },
      },
    });

    // Tarefas: visitas agendadas, retornos de hoje e algumas atrasadas
    const tarefas: { titulo: string; tipo: TipoInteracao; dataHora: Date; prioridade: "BAIXA" | "MEDIA" | "ALTA"; concluida?: boolean }[] = [];
    if (l.situacao === "Visita agendada") tarefas.push({ titulo: `Visita ao decorado — ${l.nome.split(" ")[0]}`, tipo: "VISITA", dataHora: dias(1 + (i % 3), 10 + (i % 4)), prioridade: "ALTA" });
    if (["Novo", "Aguardando corretor", "Tentativa de contato 1"].includes(l.situacao)) tarefas.push({ titulo: "Primeiro contato", tipo: "LIGACAO", dataHora: dias(0, 14 + (i % 4)), prioridade: "ALTA" });
    if (["Tentativa de contato 2", "Em atendimento"].includes(l.situacao)) tarefas.push({ titulo: "Retornar ligação", tipo: "LIGACAO", dataHora: dias(-1 - (i % 2), 16), prioridade: "MEDIA" });
    if (l.situacao === "Pré-cadastro") tarefas.push({ titulo: "Cobrar documentos de renda", tipo: "TAREFA", dataHora: dias(2, 9), prioridade: "MEDIA" });
    if (l.situacao === "Visita realizada") tarefas.push({ titulo: "Enviar simulação", tipo: "WHATSAPP", dataHora: dias(-3, 10), prioridade: "MEDIA", concluida: true });
    for (const t of tarefas) {
      await prisma.tarefa.create({ data: { ...t, empresaId: E, leadId: lead.id, responsavelId: corretor.id } });
    }

    await prisma.historico.create({
      data: { empresaId: E, entidade: "Lead", entidadeId: lead.id, campo: "criado", depois: l.situacao, usuarioId: corretor.id, criadoEm },
    });
  }

  // ── Notificações de exemplo ──
  for (const c of corretores) {
    await prisma.notificacao.create({
      data: { empresaId: E, usuarioId: c.id, titulo: "Bem-vindo ao NT CRM", texto: "Seus leads e sua agenda já estão disponíveis." },
    });
  }
  await prisma.notificacao.create({
    data: { empresaId: E, usuarioId: gerente.id, titulo: "Novo lead da equipe", texto: "Ana Paula Ribeiro chegou pelo site." },
  });

  // ── Segunda empresa (prova de isolamento multi-empresa) ──
  const outra = await prisma.empresa.create({ data: { nome: "Imobiliária Exemplo (outra empresa)", slug: "exemplo", plano: "teste" } });
  const situacaoOutra = await prisma.workflowSituacao.create({ data: { empresaId: outra.id, processo: "LEAD", nome: "Novo", cor: "#0ea5e9", ordem: 0 } });
  const gestorOutra = await prisma.usuario.create({
    data: { empresaId: outra.id, nome: "Gestor Exemplo", email: "gestor@exemplo.com.br", senhaHash, perfis: { create: { perfil: "GESTOR" } } },
  });
  const pessoaOutra = await prisma.pessoa.create({ data: { empresaId: outra.id, nome: "Cliente da Outra Empresa", telefone: "11988887777" } });
  await prisma.lead.create({
    data: { empresaId: outra.id, pessoaId: pessoaOutra.id, situacaoId: situacaoOutra.id, origem: "Site", corretorId: gestorOutra.id },
  });

  console.log("Seed concluído. Usuários (senha: %s):", SENHA);
  for (const e of ["gestor@ntcrm.com.br (GESTOR + CORRETOR)", "imobiliaria@ntcrm.com.br", "corretor1@ntcrm.com.br", "corretor2@ntcrm.com.br", "pdv@ntcrm.com.br", "correspondente@ntcrm.com.br", "gestor@exemplo.com.br (outra empresa)"]) {
    console.log("  -", e);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
