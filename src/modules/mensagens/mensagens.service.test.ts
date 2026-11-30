import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { criarCenario, limparCenario, type Cenario } from "@/test/fixtures";
import { enviarMensagem, listarMensagens } from "./mensagens.service";

let c: Cenario;
let pcId: string;
let corrUserId: string;
beforeAll(async () => {
  c = await criarCenario();
  const E = c.empresas.empA.id;
  const emp = await prisma.empreendimento.create({ data: { empresaId: E, nome: "Emp Chat", cidade: "X", uf: "SE" } });
  const corr = await prisma.correspondente.create({ data: { empresaId: E, razaoSocial: "CCA Chat", cnpj: `8${Date.now()}` } });
  corrUserId = (await prisma.usuario.create({ data: { empresaId: E, nome: "Analista", email: `analista-${Date.now()}@t.com`, senhaHash: "x", correspondenteId: corr.id, perfis: { create: { perfil: "CORRESPONDENTE" } } } })).id;
  const sit = await prisma.workflowSituacao.create({ data: { empresaId: E, processo: "PRECADASTRO", nome: "Nova", ordem: 0 } });
  pcId = (
    await prisma.preCadastro.create({
      data: { empresaId: E, pessoaId: c.leads.lead1.pessoaId, empreendimentoId: emp.id, corretorId: c.usuarios.corretor1.id, correspondenteId: corr.id, situacaoId: sit.id, rendaComprovada: 5000 },
    })
  ).id;
});
afterAll(async () => {
  await prisma.mensagem.deleteMany({ where: { empresaId: c.empresas.empA.id } });
  await limparCenario(c);
});

describe("mensagens", () => {
  it("corretor envia; correspondente é notificado e responde; outro corretor não vê", async () => {
    await enviarMensagem(c.ctx.corretor1, "PreCadastro", pcId, "Segue o comprovante de renda.");
    const n = await prisma.notificacao.findFirst({ where: { usuarioId: corrUserId } });
    expect(n?.link).toBe(`/correspondente/pre-cadastros/${pcId}`);
    const ctxCorr = { usuarioId: corrUserId, empresaId: c.empresas.empA.id, perfil: "CORRESPONDENTE" as const, imobiliariaId: null, correspondenteId: (await prisma.usuario.findUniqueOrThrow({ where: { id: corrUserId } })).correspondenteId };
    await enviarMensagem(ctxCorr, "PreCadastro", pcId, "Recebido, falta o IR.");
    expect((await listarMensagens(c.ctx.corretor1, "PreCadastro", pcId)).map((m) => m.texto)).toEqual(["Segue o comprovante de renda.", "Recebido, falta o IR."]);
    await expect(listarMensagens(c.ctx.corretor2, "PreCadastro", pcId)).rejects.toThrow("sem permissão");
    await expect(enviarMensagem(c.ctx.corretor1, "PreCadastro", pcId, "   ")).rejects.toThrow("Escreva");
  });
});
