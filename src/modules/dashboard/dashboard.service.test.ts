import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { criarCenario, limparCenario, type Cenario } from "@/test/fixtures";
import { listarLeads } from "@/modules/leads/leads.service";
import { contadoresLeads, rankingCorretores } from "./dashboard.service";

let c: Cenario;
beforeAll(async () => {
  c = await criarCenario();
  const ea = await prisma.workflowSituacao.create({ data: { empresaId: c.empresas.empA.id, processo: "LEAD", nome: "Em atendimento", ordem: 2 } });
  await prisma.workflowSituacao.create({ data: { empresaId: c.empresas.empA.id, processo: "LEAD", nome: "Venda realizada", ordem: 3, finaliza: true } });
  await prisma.lead.update({ where: { id: c.leads.lead2.id }, data: { situacaoId: ea.id } });
  await prisma.usuarioPerfil.createMany({ data: [c.usuarios.corretor1, c.usuarios.corretor2, c.usuarios.corretor3].map((u) => ({ usuarioId: u.id, perfil: "CORRETOR" as const })) });
  await prisma.interacao.create({ data: { empresaId: c.empresas.empA.id, leadId: c.leads.lead1.id, tipo: "VISITA", texto: "v", usuarioId: c.usuarios.corretor1.id } });
});
afterAll(async () => {
  await limparCenario(c);
});

describe("dashboard", () => {
  it("cada contador bate com a lista filtrada pelo mesmo filtro", async () => {
    for (const ctx of [c.ctx.corretor1, c.ctx.gerenteX, c.ctx.gestorA]) {
      for (const cont of await contadoresLeads(ctx)) {
        const lista = await listarLeads(ctx, cont.filtro);
        expect(cont.valor, `${ctx.perfil} · ${cont.rotulo}`).toBe(lista.total);
      }
    }
  });

  it("ranking da imobiliária mostra só a equipe, com visitas", async () => {
    const r = await rankingCorretores(c.ctx.gerenteX);
    expect(r.map((x) => x.nome).sort()).toEqual(["corretor1", "corretor2"]);
    expect(r.find((x) => x.nome === "corretor1")).toMatchObject({ leads: 1, visitas: 1 });
  });
});
