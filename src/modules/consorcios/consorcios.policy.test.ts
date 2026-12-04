import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { criarCenario, limparCenario, type Cenario } from "@/test/fixtures";
import { escopoConsorcio, exigirPerfilConsorcio, validarStatusConsorcio } from "./consorcios.policy";
import { exigirPerfilLocacao, validarPercentualReajuste, validarStatusLocacao } from "../locacoes/locacoes.policy";

let c: Cenario;
beforeAll(async () => {
  c = await criarCenario();
  const base = { empresaId: c.empresas.empA.id, administradora: "Embracon", valorCarta: 100000, valorParcela: 900 };
  await prisma.consorcioCota.create({ data: { ...base, corretorId: c.usuarios.corretor1.id, clienteNome: "Cliente imob X" } });
  await prisma.consorcioCota.create({ data: { ...base, corretorId: c.usuarios.corretor3.id, clienteNome: "Cliente imob Y" } });
});
afterAll(() => limparCenario(c));

const nomes = async (where: Parameters<typeof prisma.consorcioCota.findMany>[0]) =>
  (await prisma.consorcioCota.findMany(where)).map((x) => x.clienteNome).sort();

describe("permissões de consórcio", () => {
  it("cada perfil vê só o que é seu", async () => {
    expect(await nomes({ where: escopoConsorcio(c.ctx.gestorA) })).toEqual(["Cliente imob X", "Cliente imob Y"]);
    expect(await nomes({ where: escopoConsorcio(c.ctx.gerenteX) })).toEqual(["Cliente imob X"]);
    expect(await nomes({ where: escopoConsorcio(c.ctx.corretor3) })).toEqual(["Cliente imob Y"]);
    expect(await nomes({ where: escopoConsorcio(c.ctx.gestorB) })).toEqual([]);
    expect(await nomes({ where: escopoConsorcio({ ...c.ctx.gestorA, perfil: "CLIENTE" }) })).toEqual([]);
  });

  it("cliente e PDV não usam consórcio; status fora da lista é recusado", () => {
    expect(() => exigirPerfilConsorcio("CLIENTE")).toThrow();
    expect(() => exigirPerfilConsorcio("PDV")).toThrow();
    expect(() => exigirPerfilConsorcio("CORRETOR")).not.toThrow();
    expect(() => validarStatusConsorcio("QUALQUER")).toThrow();
    expect(() => validarStatusConsorcio("ATIVO")).not.toThrow();
  });
});

describe("permissões de locação", () => {
  it("cliente, PDV e correspondente não mexem em locações; só a liderança reajusta", () => {
    for (const p of ["CLIENTE", "PDV", "CORRESPONDENTE"] as const) expect(() => exigirPerfilLocacao(p)).toThrow();
    expect(() => exigirPerfilLocacao("CORRETOR")).not.toThrow();
    expect(() => exigirPerfilLocacao("CORRETOR", "reajustar")).toThrow();
    expect(() => exigirPerfilLocacao("GESTOR", "reajustar")).not.toThrow();
  });

  it("valida campo, valor e percentual", () => {
    expect(() => validarStatusLocacao("status", "ENCERRADO")).not.toThrow();
    expect(() => validarStatusLocacao("status", "<b>x</b>")).toThrow();
    expect(() => validarStatusLocacao("valorAluguel", "1")).toThrow();
    expect(() => validarPercentualReajuste(4.5)).not.toThrow();
    expect(() => validarPercentualReajuste(-100)).toThrow();
    expect(() => validarPercentualReajuste(Number.NaN)).toThrow();
  });
});
