import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { obterLead, idsLeadsVisiveis } from "@/modules/leads/leads.service";
import { escopoLead } from "@/lib/scope";
import { criarCenario, limparCenario, type Cenario } from "@/test/fixtures";

let c: Cenario;
beforeAll(async () => {
  c = await criarCenario();
});
afterAll(async () => {
  await limparCenario(c);
});

describe("escopo de leads (banco real)", () => {
  it("corretor lê o próprio lead", async () => {
    expect(await obterLead(c.ctx.corretor1, c.leads.lead1.id)).not.toBeNull();
  });

  it("corretor NÃO lê lead de outro corretor, nem da mesma imobiliária", async () => {
    expect(await obterLead(c.ctx.corretor1, c.leads.lead2.id)).toBeNull();
    expect(await obterLead(c.ctx.corretor1, c.leads.lead3.id)).toBeNull();
    expect(await idsLeadsVisiveis(c.ctx.corretor1)).toEqual([c.leads.lead1.id]);
  });

  it("imobiliária lê só os leads dos seus corretores", async () => {
    const ids = await idsLeadsVisiveis(c.ctx.gerenteX);
    expect(ids.sort()).toEqual([c.leads.lead1.id, c.leads.lead2.id].sort());
    expect(await obterLead(c.ctx.gerenteX, c.leads.lead3.id)).toBeNull();
  });

  it("gestor lê todos os leads da própria empresa e nenhum de outra empresa", async () => {
    const ids = await idsLeadsVisiveis(c.ctx.gestorA);
    expect(ids.sort()).toEqual([c.leads.lead1.id, c.leads.lead2.id, c.leads.lead3.id].sort());
    expect(await obterLead(c.ctx.gestorA, c.leads.leadB.id)).toBeNull();
    expect(await obterLead(c.ctx.gestorB, c.leads.lead1.id)).toBeNull();
  });

  it("perfis sem acesso a leads (PDV) não leem nada", async () => {
    expect(await idsLeadsVisiveis(c.ctx.pdvA)).toEqual([]);
  });
});

describe("escopoLead (unitário)", () => {
  const base = { usuarioId: "u", empresaId: "e", imobiliariaId: null, correspondenteId: null };
  it("sempre inclui empresaId", () => {
    for (const perfil of ["GESTOR", "IMOBILIARIA", "CORRETOR", "PDV", "CORRESPONDENTE", "CLIENTE"] as const) {
      expect(escopoLead({ ...base, perfil })).toMatchObject({ empresaId: "e" });
    }
  });
  it("imobiliária sem imobiliariaId não vê nada", () => {
    expect(escopoLead({ ...base, perfil: "IMOBILIARIA" }).imobiliariaId).toBe("__sem_acesso__");
  });
});
