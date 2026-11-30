import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { criarCenario, limparCenario, type Cenario } from "@/test/fixtures";
import { alterarStatusContrato, gerarContrato, salvarModelo } from "./contratos.service";

let c: Cenario;
let reservaId: string;

beforeAll(async () => {
  c = await criarCenario();
  const E = c.empresas.empA.id;
  const emp = await prisma.empreendimento.create({ data: { empresaId: E, nome: "Emp Contrato", cidade: "Aracaju", uf: "SE" } });
  const etapa = await prisma.etapa.create({ data: { empresaId: E, empreendimentoId: emp.id, nome: "E1" } });
  const bloco = await prisma.bloco.create({ data: { empresaId: E, etapaId: etapa.id, nome: "Quadra A" } });
  const un = await prisma.unidade.create({ data: { empresaId: E, blocoId: bloco.id, numero: "07", tipologia: "Casa", areaPrivativa: 54.2, areaTotal: 57, situacao: "RESERVADA" } });
  const sit = await prisma.workflowSituacao.create({ data: { empresaId: E, processo: "RESERVA", nome: "Nova", ordem: 0 } });
  await prisma.pessoa.update({ where: { id: c.leads.lead1.pessoaId }, data: { cpf: "52998224725" } });
  reservaId = (
    await prisma.reserva.create({
      data: {
        empresaId: E,
        unidadeId: un.id,
        pessoaId: c.leads.lead1.pessoaId,
        corretorId: c.usuarios.corretor1.id,
        imobiliariaId: c.usuarios.corretor1.imobiliariaId,
        situacaoId: sit.id,
        valorTabela: 239900,
        valorTotal: 239900,
        validadeAte: new Date(Date.now() + 86_400_000),
        parcelas: { create: [{ serie: "SINAL", numero: 1, vencimento: new Date("2026-12-10"), valor: 23990 }, { serie: "FINANCIAMENTO", numero: 1, vencimento: new Date("2029-06-10"), valor: 215910 }] },
      },
    })
  ).id;
});
afterAll(async () => {
  await limparCenario(c);
});

describe("contratos", () => {
  it("gera contrato com variáveis preenchidas; assinatura marca a reserva", async () => {
    await expect(salvarModelo(c.ctx.corretor1, null, { nome: "X", conteudo: "texto qualquer suficientemente longo" })).rejects.toThrow("Somente o gestor");
    const modeloId = await salvarModelo(c.ctx.gestorA, null, {
      nome: "Proposta",
      conteudo: "Comprador {{cliente.nome}} CPF {{cliente.cpf}} unidade {{unidade.numero}} ({{unidade.bloco}}) por {{reserva.valorTotal}} ({{reserva.valorTotalExtenso}}).\n{{condicao}}",
    });
    const id = await gerarContrato(c.ctx.corretor1, reservaId, modeloId);
    const contrato = await prisma.contrato.findUniqueOrThrow({ where: { id } });
    expect(contrato.conteudo).toContain("CPF 529.982.247-25");
    expect(contrato.conteudo).toContain("unidade 07 (Quadra A)");
    expect(contrato.conteudo).toContain("duzentos e trinta e nove mil e novecentos reais");
    expect(contrato.conteudo).toContain("**Sinal:** 1x de R$");
    await expect(gerarContrato(c.ctx.corretor2, reservaId, modeloId)).rejects.toThrow("sem permissão");

    await expect(alterarStatusContrato(c.ctx.corretor1, id, "ASSINADO")).rejects.toThrow("Somente o gestor");
    await alterarStatusContrato(c.ctx.gestorA, id, "ASSINADO");
    expect((await prisma.reserva.findUniqueOrThrow({ where: { id: reservaId } })).contratoAssinado).toBe(true);
  });
});
