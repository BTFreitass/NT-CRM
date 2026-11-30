import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { criarCenario, limparCenario, type Cenario } from "@/test/fixtures";
import {
  bloquearUnidade,
  criarBloco,
  criarEtapa,
  criarUnidadesEmLote,
  desbloquearUnidade,
  espelhoDeVendas,
  salvarEmpreendimento,
} from "./empreendimentos.service";

let c: Cenario;
let empId: string;
let blocoId: string;

beforeAll(async () => {
  c = await criarCenario();
  const emp = await salvarEmpreendimento(c.ctx.gestorA, null, {
    nome: "Teste Park",
    cidade: "Aracaju",
    uf: "se",
    imobiliariaIds: [c.usuarios.gerenteX.imobiliariaId],
  });
  empId = emp.id;
  const etapa = await criarEtapa(c.ctx.gestorA, empId, { nome: "Etapa 1" });
  blocoId = (await criarBloco(c.ctx.gestorA, etapa.id, { nome: "Quadra A" })).id;
});
afterAll(async () => {
  await prisma.empreendimento.deleteMany({ where: { id: empId } });
  await limparCenario(c);
});

describe("empreendimentos", () => {
  it("cria unidades em lote e ignora números repetidos", async () => {
    const r1 = await criarUnidadesEmLote(c.ctx.gestorA, { blocoId, inicio: 1, fim: 30, tipologia: "Casa", areaPrivativa: 54, areaTotal: 58 });
    expect(r1).toEqual({ criadas: 30, ignoradas: 0 });
    const r2 = await criarUnidadesEmLote(c.ctx.gestorA, { blocoId, inicio: 29, fim: 31, tipologia: "Casa", areaPrivativa: 54, areaTotal: 58 });
    expect(r2).toEqual({ criadas: 1, ignoradas: 2 });
  });

  it("corretor não cria unidades", async () => {
    await expect(
      criarUnidadesEmLote(c.ctx.corretor1, { blocoId, inicio: 40, fim: 41, tipologia: "Casa", areaPrivativa: 1, areaTotal: 1 }),
    ).rejects.toThrow("Somente o gestor");
  });

  it("bloqueia com motivo e desbloqueia; espelho reflete os totais", async () => {
    const u = await prisma.unidade.findFirstOrThrow({ where: { blocoId, numero: "01" } });
    await expect(bloquearUnidade(c.ctx.gestorA, u.id, "")).rejects.toThrow("motivo");
    await bloquearUnidade(c.ctx.gestorA, u.id, "Permuta");
    let esp = await espelhoDeVendas(c.ctx.gestorA, { empreendimento: empId });
    expect(esp.totais).toMatchObject({ unidades: 31, BLOQUEADA: 1, DISPONIVEL: 30 });
    esp = await espelhoDeVendas(c.ctx.gestorA, { empreendimento: empId, situacao: "BLOQUEADA" });
    expect(esp.totais.unidades).toBe(1);
    await desbloquearUnidade(c.ctx.gestorA, u.id);
  });

  it("escopo: corretor da imobiliária associada vê; o de outra imobiliária não", async () => {
    expect((await espelhoDeVendas(c.ctx.corretor1, { empreendimento: empId })).empreendimento?.id).toBe(empId);
    expect((await espelhoDeVendas(c.ctx.corretor3, { empreendimento: empId })).empreendimento).toBeNull();
    expect((await espelhoDeVendas(c.ctx.gestorB, { empreendimento: empId })).empreendimento).toBeNull();
  });
});
