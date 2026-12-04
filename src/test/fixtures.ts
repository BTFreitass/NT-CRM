import { prisma } from "@/lib/prisma";
import type { Contexto } from "@/lib/scope";

/**
 * Cria um cenário isolado para testes de integração:
 * Empresa A: imobiliária X (gerente, corretor1, corretor2), imobiliária Y (corretor3), gestor.
 * Empresa B: gestor e um lead.
 */
export async function criarCenario() {
  const sufixo = Math.random().toString(36).slice(2, 8);
  const empA = await prisma.empresa.create({ data: { nome: `Teste A ${sufixo}`, slug: `a-${sufixo}` } });
  const empB = await prisma.empresa.create({ data: { nome: `Teste B ${sufixo}`, slug: `b-${sufixo}` } });

  const sitA = await prisma.workflowSituacao.create({ data: { empresaId: empA.id, processo: "LEAD", nome: "Novo", ordem: 0 } });
  const sitObrig = await prisma.workflowSituacao.create({
    data: { empresaId: empA.id, processo: "LEAD", nome: "Pré-cadastro", ordem: 1, camposObrigatorios: ["cpf", "rendaFamiliar"] },
  });
  const sitB = await prisma.workflowSituacao.create({ data: { empresaId: empB.id, processo: "LEAD", nome: "Novo", ordem: 0 } });

  const imobX = await prisma.imobiliaria.create({ data: { empresaId: empA.id, razaoSocial: "X", nomeFantasia: "X", cnpj: `1${sufixo}` } });
  const imobY = await prisma.imobiliaria.create({ data: { empresaId: empA.id, razaoSocial: "Y", nomeFantasia: "Y", cnpj: `2${sufixo}` } });

  const usuario = (empresaId: string, nome: string, imobiliariaId?: string) =>
    prisma.usuario.create({ data: { empresaId, nome, email: `${nome}-${sufixo}@teste.com`, senhaHash: "x", imobiliariaId } });

  const gestorA = await usuario(empA.id, "gestora");
  const gerenteX = await usuario(empA.id, "gerentex", imobX.id);
  const corretor1 = await usuario(empA.id, "corretor1", imobX.id);
  const corretor2 = await usuario(empA.id, "corretor2", imobX.id);
  const corretor3 = await usuario(empA.id, "corretor3", imobY.id);
  const gestorB = await usuario(empB.id, "gestorb");

  const lead = async (empresaId: string, situacaoId: string, corretorId: string, imobiliariaId: string | null, nome: string) => {
    const pessoa = await prisma.pessoa.create({ data: { empresaId, nome, telefone: "79900000000" } });
    return prisma.lead.create({ data: { empresaId, pessoaId: pessoa.id, situacaoId, corretorId, imobiliariaId, origem: "Teste" } });
  };

  const lead1 = await lead(empA.id, sitA.id, corretor1.id, imobX.id, "Lead do corretor 1");
  const lead2 = await lead(empA.id, sitA.id, corretor2.id, imobX.id, "Lead do corretor 2");
  const lead3 = await lead(empA.id, sitA.id, corretor3.id, imobY.id, "Lead do corretor 3 (imob Y)");
  const leadB = await lead(empB.id, sitB.id, gestorB.id, null, "Lead da empresa B");

  const ctx = (u: { id: string; empresaId: string; imobiliariaId: string | null }, perfil: Contexto["perfil"]): Contexto => ({
    usuarioId: u.id,
    empresaId: u.empresaId,
    perfil,
    imobiliariaId: u.imobiliariaId,
    correspondenteId: null,
  });

  return {
    empresas: { empA, empB },
    situacoes: { sitA, sitObrig, sitB },
    usuarios: { gestorA, gerenteX, corretor1, corretor2, corretor3, gestorB },
    leads: { lead1, lead2, lead3, leadB },
    ctx: {
      gestorA: ctx(gestorA, "GESTOR"),
      gerenteX: ctx(gerenteX, "IMOBILIARIA"),
      corretor1: ctx(corretor1, "CORRETOR"),
      corretor2: ctx(corretor2, "CORRETOR"),
      corretor3: ctx(corretor3, "CORRETOR"),
      gestorB: ctx(gestorB, "GESTOR"),
      pdvA: { ...ctx(gestorA, "PDV") },
    },
  };
}

export type Cenario = Awaited<ReturnType<typeof criarCenario>>;

/** Remove tudo das empresas do cenário. */
export async function limparCenario(c: Cenario) {
  const ids = [c.empresas.empA.id, c.empresas.empB.id];
  const where = { empresaId: { in: ids } };
  await prisma.consorcioCota.deleteMany({ where });
  await prisma.contratoLocacao.deleteMany({ where });
  await prisma.metaComercial.deleteMany({ where });
  await prisma.grupoPermissao.deleteMany({ where });
  await prisma.chaveMovimentacao.deleteMany({ where });
  await prisma.lancamentoFinanceiro.deleteMany({ where });
  await prisma.assinaturaDocumento.deleteMany({ where });
  await prisma.indiceReajuste.deleteMany({ where });
  await prisma.seguroImobiliario.deleteMany({ where });
  await prisma.treinamentoVideo.deleteMany({ where });
  await prisma.envioDocumentoToken.deleteMany({ where });
  await prisma.imovelAvulso.deleteMany({ where });
  await prisma.comunicado.deleteMany({ where });
  await prisma.materialEmpreendimento.deleteMany({ where });
  await prisma.templateMensagem.deleteMany({ where });
  await prisma.faturaSaaS.deleteMany({ where });
  await prisma.analiseIA.deleteMany({ where });
  await prisma.pesquisaSatisfacao.deleteMany({ where });
  await prisma.chamadoAssistencia.deleteMany({ where });
  await prisma.etapaObra.deleteMany({ where });
  await prisma.boleto.deleteMany({ where });
  await prisma.integracaoLog.deleteMany({ where });
  await prisma.integracaoConfig.deleteMany({ where });
  await prisma.webhookLog.deleteMany({ where });
  await prisma.webhookEntrada.deleteMany({ where });
  await prisma.plantao.deleteMany({ where });
  await prisma.filaMembro.deleteMany({ where });
  await prisma.filaDistribuicao.deleteMany({ where });
  await prisma.mensagem.deleteMany({ where });
  await prisma.comissao.deleteMany({ where });
  await prisma.pagamentoLote.deleteMany({ where });
  await prisma.comissaoRegra.deleteMany({ where });
  await prisma.repasse.deleteMany({ where });
  await prisma.contrato.deleteMany({ where });
  await prisma.modeloContrato.deleteMany({ where });
  await prisma.reserva.deleteMany({ where });
  await prisma.preCadastro.deleteMany({ where });
  await prisma.documento.deleteMany({ where });
  await prisma.tabelaPreco.deleteMany({ where });
  await prisma.historico.deleteMany({ where });
  await prisma.notificacao.deleteMany({ where });
  await prisma.tarefa.deleteMany({ where });
  await prisma.interacao.deleteMany({ where });
  await prisma.lead.deleteMany({ where });
  await prisma.usuario.deleteMany({ where });
  await prisma.pessoa.deleteMany({ where });
  await prisma.unidade.deleteMany({ where });
  await prisma.empreendimento.deleteMany({ where });
  await prisma.correspondente.deleteMany({ where });
  await prisma.imobiliaria.deleteMany({ where });
  await prisma.workflowSituacao.deleteMany({ where });
  await prisma.empresa.deleteMany({ where: { id: { in: ids } } });
}
