import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { criarCenario, limparCenario, type Cenario } from "@/test/fixtures";
import { mover } from "@/modules/workflow/workflow.service";
import { cancelarReserva } from "./reservas.cancelamento";
import { aprovarReserva, atualizarCondicao, criarReserva, listarReservas, marcarContratoAssinado } from "./reservas.service";

let c: Cenario;
const u: string[] = [];
const sit: Record<string, string> = {};
const series = [
  { tipo: "SINAL" as const, percentual: 10, parcelas: 1, inicioMeses: 0 },
  { tipo: "FINANCIAMENTO" as const, percentual: 90, parcelas: 1, inicioMeses: 30 },
];

beforeAll(async () => {
  c = await criarCenario();
  const E = c.empresas.empA.id;
  const emp = await prisma.empreendimento.create({ data: { empresaId: E, nome: "Emp R", cidade: "Aracaju", uf: "SE", imobiliarias: { create: { imobiliariaId: c.usuarios.gerenteX.imobiliariaId! } } } });
  const etapa = await prisma.etapa.create({ data: { empresaId: E, empreendimentoId: emp.id, nome: "E1" } });
  const bloco = await prisma.bloco.create({ data: { empresaId: E, etapaId: etapa.id, nome: "A" } });
  for (const n of ["01", "02", "03"]) u.push((await prisma.unidade.create({ data: { empresaId: E, blocoId: bloco.id, numero: n, tipologia: "Casa", areaPrivativa: 50, areaTotal: 55 } })).id);
  await prisma.tabelaPreco.create({
    data: {
      empresaId: E,
      empreendimentoId: emp.id,
      nome: "T",
      vigenciaInicio: new Date("2026-01-01"),
      descontoMaximo: 2,
      itens: { create: u.map((id) => ({ unidadeId: id, valor: 200_000 })) },
      series: { create: series.map((s, ordem) => ({ ...s, ordem })) },
    },
  });
  await prisma.pessoa.update({ where: { id: c.leads.lead1.pessoaId }, data: { cpf: "39053344705" } });
  await prisma.pessoa.update({ where: { id: c.leads.lead2.pessoaId }, data: { cpf: "15350946056" } });
  await prisma.usuarioPerfil.createMany({ data: [c.usuarios.corretor1, c.usuarios.corretor2].map((x) => ({ usuarioId: x.id, perfil: "CORRETOR" as const })) });
  await prisma.workflowSituacao.createMany({
    data: [
      { empresaId: E, processo: "LEAD", nome: "Com reserva", ordem: 5 },
      { empresaId: E, processo: "LEAD", nome: "Venda realizada", ordem: 6, finaliza: true },
    ],
  });
  const defs = [
    { nome: "Nova reserva", prazoHoras: 48 },
    { nome: "Aprovada", campos: ["aprovada"], perfis: ["GESTOR"] },
    { nome: "Vendida", finaliza: true, campos: ["aprovada", "contratoAssinado"], perfis: ["GESTOR"] },
    { nome: "Cancelada", cancela: true, campos: ["motivoCancelamento"] },
  ];
  for (const [i, d] of defs.entries()) {
    sit[d.nome] = (
      await prisma.workflowSituacao.create({
        data: { empresaId: E, processo: "RESERVA", nome: d.nome, ordem: i, prazoHoras: d.prazoHoras, finaliza: !!d.finaliza, cancela: !!d.cancela, camposObrigatorios: d.campos ?? [], perfisPermitidos: (d.perfis ?? []) as never },
      })
    ).id;
  }
});
afterAll(async () => {
  await limparCenario(c);
});

const unidade = (id: string) => prisma.unidade.findUniqueOrThrow({ where: { id } });

describe("reservas", () => {
  let r1 = "";

  it("corretor reserva a partir do lead: unidade RESERVADA, parcelas e lead 'Com reserva'", async () => {
    r1 = await criarReserva(c.ctx.corretor1, { unidadeId: u[0], leadId: c.leads.lead1.id, valorTotal: "200.000", series });
    const r = await prisma.reserva.findUniqueOrThrow({ where: { id: r1 }, include: { parcelas: true } });
    expect(r).toMatchObject({ corretorId: c.usuarios.corretor1.id, imobiliariaId: c.usuarios.corretor1.imobiliariaId, ativa: true, aprovada: false });
    expect(r.parcelas.reduce((a, p) => a + Number(p.valor), 0)).toBe(200_000);
    expect((await unidade(u[0])).situacao).toBe("RESERVADA");
    const lead = await prisma.lead.findUniqueOrThrow({ where: { id: c.leads.lead1.id }, include: { situacao: true } });
    expect(lead.situacao.nome).toBe("Com reserva");
  });

  it("exige CPF do cliente do lead", async () => {
    await prisma.pessoa.update({ where: { id: c.leads.lead3.pessoaId }, data: { cpf: null } });
    await expect(criarReserva(c.ctx.gestorA, { unidadeId: u[2], leadId: c.leads.lead3.id, valorTotal: 200000, series })).rejects.toThrow("CPF");
  });

  it("não reserva unidade já reservada", async () => {
    await expect(criarReserva(c.ctx.corretor2, { unidadeId: u[0], leadId: c.leads.lead2.id, valorTotal: 200000, series })).rejects.toThrow("não está mais disponível");
  });

  it("duas reservas simultâneas na mesma unidade: só uma passa", async () => {
    const tentativas = await Promise.allSettled([
      criarReserva(c.ctx.corretor1, { unidadeId: u[1], pessoa: { nome: "Cliente Um", cpf: "52998224725", telefone: "79911110001" }, valorTotal: 200000, series }),
      criarReserva(c.ctx.corretor2, { unidadeId: u[1], pessoa: { nome: "Cliente Dois", cpf: "11144477735", telefone: "79911110002" }, valorTotal: 200000, series }),
    ]);
    expect(tentativas.filter((t) => t.status === "fulfilled")).toHaveLength(1);
    expect(await prisma.reserva.count({ where: { unidadeId: u[1], ativa: true } })).toBe(1);
  });

  it("desconto acima do máximo só com o gestor", async () => {
    await expect(criarReserva(c.ctx.corretor1, { unidadeId: u[2], leadId: c.leads.lead1.id, valorTotal: 190000, series })).rejects.toThrow("acima do máximo");
  });

  it("escopo: corretor2 não vê a reserva do corretor1; imobiliária vê as duas", async () => {
    expect((await listarReservas(c.ctx.corretor2, {})).itens.map((r) => r.id)).not.toContain(r1);
    expect((await listarReservas(c.ctx.gerenteX, {})).total).toBe(2);
  });

  it("aprovação: só gestor; unidade EM_PROCESSO; alteração depois revoga a aprovação", async () => {
    await expect(aprovarReserva(c.ctx.corretor1, r1)).rejects.toThrow("Somente o gestor");
    await aprovarReserva(c.ctx.gestorA, r1);
    let r = await prisma.reserva.findUniqueOrThrow({ where: { id: r1 } });
    expect(r.aprovada).toBe(true);
    expect(r.situacaoId).toBe(sit["Aprovada"]);
    expect((await unidade(u[0])).situacao).toBe("EM_PROCESSO");

    await atualizarCondicao(c.ctx.corretor1, r1, { valorTotal: 199000, series });
    r = await prisma.reserva.findUniqueOrThrow({ where: { id: r1 } });
    expect(r).toMatchObject({ aprovada: false, alteradaAposAprovacao: true });
    expect((await unidade(u[0])).situacao).toBe("RESERVADA");
    await aprovarReserva(c.ctx.gestorA, r1);
  });

  it("venda exige contrato assinado; ao vender, unidade VENDIDA e lead em 'Venda realizada'", async () => {
    await expect(mover(c.ctx.gestorA, "Reserva", r1, sit["Vendida"])).rejects.toThrow("Contrato assinado");
    await marcarContratoAssinado(c.ctx.gestorA, r1, true);
    await mover(c.ctx.gestorA, "Reserva", r1, sit["Vendida"]);
    expect((await unidade(u[0])).situacao).toBe("VENDIDA");
    expect((await prisma.reserva.findUniqueOrThrow({ where: { id: r1 } })).ativa).toBe(false);
    const lead = await prisma.lead.findUniqueOrThrow({ where: { id: c.leads.lead1.id }, include: { situacao: true } });
    expect(lead.situacao.nome).toBe("Venda realizada");
  });

  it("cancelamento exige motivo e libera a unidade", async () => {
    const r = await prisma.reserva.findFirstOrThrow({ where: { unidadeId: u[1], ativa: true } });
    const ctx = r.corretorId === c.usuarios.corretor1.id ? c.ctx.corretor1 : c.ctx.corretor2;
    await expect(cancelarReserva(ctx, r.id, "")).rejects.toThrow("motivo");
    await cancelarReserva(ctx, r.id, "Cliente desistiu");
    expect((await unidade(u[1])).situacao).toBe("DISPONIVEL");
    expect(await prisma.reserva.count({ where: { unidadeId: u[1], ativa: true } })).toBe(0);
  });
});
