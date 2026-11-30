import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { mover, criarSituacao, excluirSituacao } from "./workflow.service";
import { criarCenario, limparCenario, type Cenario } from "@/test/fixtures";

let c: Cenario;
beforeAll(async () => {
  c = await criarCenario();
});
afterAll(async () => {
  await limparCenario(c);
});

describe("workflow.mover", () => {
  it("recusa mover para situação com campo obrigatório vazio, com mensagem clara", async () => {
    await expect(mover(c.ctx.corretor1, "Lead", c.leads.lead1.id, c.situacoes.sitObrig.id)).rejects.toThrow(
      'Para mover para "Pré-cadastro", preencha: CPF, Renda familiar.',
    );
    const lead = await prisma.lead.findUnique({ where: { id: c.leads.lead1.id } });
    expect(lead?.situacaoId).toBe(c.situacoes.sitA.id);
  });

  it("move quando os campos estão preenchidos e grava histórico e notificação", async () => {
    await prisma.pessoa.update({ where: { id: c.leads.lead1.pessoaId }, data: { cpf: "52998224725", rendaFamiliar: 5000 } });
    const r = await mover(c.ctx.gerenteX, "Lead", c.leads.lead1.id, c.situacoes.sitObrig.id);
    expect(r.mudou).toBe(true);
    const hist = await prisma.historico.findFirst({ where: { entidadeId: c.leads.lead1.id, campo: "situacao" } });
    expect(hist).toMatchObject({ antes: "Novo", depois: "Pré-cadastro", usuarioId: c.usuarios.gerenteX.id });
    const notif = await prisma.notificacao.findFirst({ where: { usuarioId: c.usuarios.corretor1.id } });
    expect(notif?.titulo).toContain("Pré-cadastro");
  });

  it("não move lead fora do escopo", async () => {
    await expect(mover(c.ctx.corretor1, "Lead", c.leads.lead2.id, c.situacoes.sitObrig.id)).rejects.toThrow("sem permissão");
  });

  it("não aceita situação de outra empresa", async () => {
    await expect(mover(c.ctx.gestorA, "Lead", c.leads.lead3.id, c.situacoes.sitB.id)).rejects.toThrow("Situação de destino inválida");
  });
});

describe("configuração do workflow", () => {
  it("só o gestor configura", async () => {
    await expect(criarSituacao(c.ctx.corretor1, { processo: "LEAD", nome: "Teste", cor: "#000000" })).rejects.toThrow("Somente o gestor");
  });
  it("não exclui situação em uso", async () => {
    await expect(excluirSituacao(c.ctx.gestorA, c.situacoes.sitA.id)).rejects.toThrow("Mova-os antes");
  });
  it("cria e exclui situação sem uso", async () => {
    const s = await criarSituacao(c.ctx.gestorA, { processo: "LEAD", nome: "Nova", cor: "#123456", camposObrigatorios: ["email"] });
    expect(s.ordem).toBe(2);
    await excluirSituacao(c.ctx.gestorA, s.id);
  });
});
