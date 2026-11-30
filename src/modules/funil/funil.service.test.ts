import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { criarCenario, limparCenario, type Cenario } from "@/test/fixtures";
import { funilDeVendas } from "./funil.service";

let c: Cenario;
beforeAll(async () => {
  c = await criarCenario();
  await prisma.interacao.create({ data: { empresaId: c.empresas.empA.id, leadId: c.leads.lead1.id, tipo: "VISITA", texto: "v", usuarioId: c.usuarios.corretor1.id } });
});
afterAll(async () => {
  await limparCenario(c);
});

describe("funil", () => {
  it("respeita escopo e conta visitas", async () => {
    const g = await funilDeVendas(c.ctx.gestorA, {});
    expect(g.etapas.find((e) => e.chave === "leads")?.quantidade).toBe(3);
    expect(g.etapas.find((e) => e.chave === "visitas")?.quantidade).toBe(1);
    const imob = await funilDeVendas(c.ctx.gerenteX, {});
    expect(imob.etapas[0].quantidade).toBe(2);
    const cor = await funilDeVendas(c.ctx.corretor2, {});
    expect(cor.etapas[0].quantidade).toBe(1);
    expect(cor.etapas[1].quantidade).toBe(0);
  });
  it("período sem dados zera o funil", async () => {
    const r = await funilDeVendas(c.ctx.gestorA, { de: "2020-01-01", ate: "2020-01-31" });
    expect(r.etapas.every((e) => e.quantidade === 0)).toBe(true);
  });
});
