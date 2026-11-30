import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { criarCenario, limparCenario, type Cenario } from "@/test/fixtures";
import { PADROES } from "@/modules/workflow/padroes";
import { mover } from "@/modules/workflow/workflow.service";
import { aprovarReserva, criarReserva, marcarContratoAssinado } from "./reservas.service";
import { cederDireitos, distratarVenda } from "./reservas.posvenda";

let c: Cenario;
let reservaId: string;
let unidadeId: string;
const sit: Record<string, Record<string, string>> = {};
const series = [
  { tipo: "SINAL" as const, percentual: 20, parcelas: 1, inicioMeses: 0 },
  { tipo: "FINANCIAMENTO" as const, percentual: 80, parcelas: 1, inicioMeses: 30 },
];

beforeAll(async () => {
  c = await criarCenario();
  const E = c.empresas.empA.id;
  const emp = await prisma.empreendimento.create({ data: { empresaId: E, nome: "Emp Distrato", cidade: "Aracaju", uf: "SE", imobiliarias: { create: { imobiliariaId: c.usuarios.gerenteX.imobiliariaId! } } } });
  const etapa = await prisma.etapa.create({ data: { empresaId: E, empreendimentoId: emp.id, nome: "E1" } });
  const bloco = await prisma.bloco.create({ data: { empresaId: E, etapaId: etapa.id, nome: "A" } });
  unidadeId = (await prisma.unidade.create({ data: { empresaId: E, blocoId: bloco.id, numero: "05", tipologia: "Casa", areaPrivativa: 50, areaTotal: 55 } })).id;
  await prisma.tabelaPreco.create({ data: { empresaId: E, empreendimentoId: emp.id, nome: "T", vigenciaInicio: new Date("2026-01-01"), itens: { create: { unidadeId, valor: 200_000 } }, series: { create: series } } });
  await prisma.usuarioPerfil.createMany({ data: [{ usuarioId: c.usuarios.corretor1.id, perfil: "CORRETOR" }] });
  await prisma.pessoa.update({ where: { id: c.leads.lead1.pessoaId }, data: { cpf: "39053344705", endereco: "Rua A" } });
  await prisma.comissaoRegra.create({ data: { empresaId: E, nome: "Geral", percentualImobiliaria: 4, percentualCorretor: 1 } });
  for (const processo of ["LEAD", "RESERVA", "REPASSE", "COMISSAO"] as const) {
    sit[processo] = {};
    for (const [i, s] of PADROES[processo].entries()) {
      if (processo === "LEAD" && !["Com reserva", "Venda realizada", "Perdido"].includes(s.nome)) continue;
      sit[processo][s.nome] = (
        await prisma.workflowSituacao.create({
          data: { empresaId: E, processo, nome: s.nome, cor: s.cor, ordem: 10 + i, finaliza: !!s.finaliza, cancela: !!s.cancela, camposObrigatorios: s.campos ?? [], perfisPermitidos: s.perfis ?? [] },
        })
      ).id;
    }
  }
  reservaId = await criarReserva(c.ctx.corretor1, { unidadeId, leadId: c.leads.lead1.id, valorTotal: 200000, series });
  await aprovarReserva(c.ctx.gestorA, reservaId);
  await marcarContratoAssinado(c.ctx.gestorA, reservaId, true);
  await mover(c.ctx.gestorA, "Reserva", reservaId, sit.RESERVA["Vendida"]);
  // paga a comissão do corretor para testar o estorno
  const comCorretor = await prisma.comissao.findFirstOrThrow({ where: { reservaId, beneficiario: "CORRETOR" } });
  await prisma.comissao.update({ where: { id: comCorretor.id }, data: { situacaoId: sit.COMISSAO["Paga"], pagoEm: new Date() } });
});
afterAll(async () => {
  await limparCenario(c);
});

describe("cessão e distrato", () => {
  it("cessão troca o titular e registra o histórico; só o gestor", async () => {
    const dados = { nome: "Novo Titular", cpf: "11144477735", telefone: "79999998888", taxa: "1.500" };
    await expect(cederDireitos(c.ctx.corretor1, reservaId, dados)).rejects.toThrow("Somente o gestor");
    await cederDireitos(c.ctx.gestorA, reservaId, dados);
    const r = await prisma.reserva.findUniqueOrThrow({ where: { id: reservaId }, include: { pessoa: true, cessoes: true } });
    expect(r.pessoa.nome).toBe("Novo Titular");
    expect(r.cessoes).toHaveLength(1);
    expect(Number(r.cessoes[0].taxa)).toBe(1500);
  });

  it("distrato: unidade bloqueada, repasse cancelado, comissão aberta cancelada, paga estornada, lead perdido", async () => {
    await expect(distratarVenda(c.ctx.gestorA, reservaId, { motivo: "x", bloquearUnidade: false })).rejects.toThrow();
    await distratarVenda(c.ctx.gestorA, reservaId, { motivo: "Cliente perdeu o emprego", valorDevolvido: "30.000", multa: "10.000", bloquearUnidade: true, motivoBloqueio: "Aguardando revenda" });
    const u = await prisma.unidade.findUniqueOrThrow({ where: { id: unidadeId } });
    expect(u).toMatchObject({ situacao: "BLOQUEADA", motivoBloqueio: "Aguardando revenda" });
    const rp = await prisma.repasse.findUniqueOrThrow({ where: { reservaId }, include: { situacao: true } });
    expect(rp.situacao.cancela).toBe(true);
    const coms = await prisma.comissao.findMany({ where: { reservaId }, include: { situacao: true }, orderBy: { criadoEm: "asc" } });
    expect(coms.find((x) => x.beneficiario === "IMOBILIARIA" && !x.estornoDeId)?.situacao.cancela).toBe(true);
    const estorno = coms.find((x) => x.estornoDeId);
    expect(Number(estorno?.valor)).toBe(-2000);
    const lead = await prisma.lead.findUniqueOrThrow({ where: { id: c.leads.lead1.id }, include: { situacao: true } });
    expect(lead.situacao.nome).toBe("Perdido");
    expect(lead.motivoPerda).toContain("Distrato");
    await expect(distratarVenda(c.ctx.gestorA, reservaId, { motivo: "de novo por algum motivo" })).rejects.toThrow("já foi distratada");
  });
});
