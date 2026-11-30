import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { criarCenario, limparCenario, type Cenario } from "@/test/fixtures";
import { aplicarPrecoEmLote, novaVersaoComReajuste, precoVigente, salvarTabela, tabelaVigente } from "./precos.service";

let c: Cenario;
let empId: string;
const unidadeIds: string[] = [];
const series = [
  { tipo: "SINAL", percentual: 10, parcelas: 1 },
  { tipo: "FINANCIAMENTO", percentual: 90, parcelas: 1, inicioMeses: 30 },
];

beforeAll(async () => {
  c = await criarCenario();
  const E = c.empresas.empA.id;
  const emp = await prisma.empreendimento.create({ data: { empresaId: E, nome: "Emp Preço", cidade: "Aracaju", uf: "SE" } });
  empId = emp.id;
  const etapa = await prisma.etapa.create({ data: { empresaId: E, empreendimentoId: emp.id, nome: "E1" } });
  const bloco = await prisma.bloco.create({ data: { empresaId: E, etapaId: etapa.id, nome: "A" } });
  for (const [n, tip] of [["01", "Casa 2q"], ["02", "Casa 3q"], ["03", "Casa 2q"]]) {
    unidadeIds.push((await prisma.unidade.create({ data: { empresaId: E, blocoId: bloco.id, numero: n, tipologia: tip, areaPrivativa: 50, areaTotal: 55 } })).id);
  }
});
afterAll(async () => {
  await prisma.empreendimento.deleteMany({ where: { id: empId } });
  await limparCenario(c);
});

describe("tabelas de preço", () => {
  it("exige séries somando 100% e só o gestor salva", async () => {
    await expect(salvarTabela(c.ctx.gestorA, null, { empreendimentoId: empId, nome: "T", vigenciaInicio: "2026-11-01", series: [{ tipo: "SINAL", percentual: 50, parcelas: 1 }] })).rejects.toThrow("100%");
    await expect(salvarTabela(c.ctx.corretor1, null, { empreendimentoId: empId, nome: "T", vigenciaInicio: "2026-11-01", series })).rejects.toThrow("Somente o gestor");
  });

  it("aplica preço em lote por tipologia, define vigente e reajusta em nova versão", async () => {
    const id = await salvarTabela(c.ctx.gestorA, null, { empreendimentoId: empId, nome: "Nov/26", vigenciaInicio: "2026-11-01", series });
    expect(await aplicarPrecoEmLote(c.ctx.gestorA, id, { valor: "200.000,00", tipologia: "Casa 2q" })).toBe(2);
    expect(await aplicarPrecoEmLote(c.ctx.gestorA, id, { valor: 250000, somenteSemPreco: true })).toBe(1);
    const p = await precoVigente(c.empresas.empA.id, unidadeIds[1]);
    expect(p?.valor).toBe(250000);

    const nova = await novaVersaoComReajuste(c.ctx.gestorA, id, { nome: "Dez/26", vigenciaInicio: "2026-12-01", percentual: 1.5 });
    const vigenteEmDez = await tabelaVigente(c.empresas.empA.id, empId, new Date("2026-12-15T12:00:00Z"));
    expect(vigenteEmDez?.id).toBe(nova);
    const vigenteEmNov = await tabelaVigente(c.empresas.empA.id, empId, new Date("2026-11-15T12:00:00Z"));
    expect(vigenteEmNov?.id).toBe(id);
    const item = await prisma.tabelaPrecoItem.findUniqueOrThrow({ where: { tabelaId_unidadeId: { tabelaId: nova, unidadeId: unidadeIds[0] } } });
    expect(Number(item.valor)).toBe(203000);
  });
});
