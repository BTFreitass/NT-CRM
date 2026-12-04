import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { abrirArquivo } from "@/lib/storage";
import { criarCenario, limparCenario, type Cenario } from "@/test/fixtures";
import { gerarLinkEnvioDocumentos, registrarDocumentoPublico } from "./envio-publico.service";

let c: Cenario;
let pcId: string;
let token: string;
const PNG = Buffer.from("89504e470d0a1a0a0000000d49484452", "hex");

beforeAll(async () => {
  c = await criarCenario();
  const E = c.empresas.empA.id;
  const emp = await prisma.empreendimento.create({ data: { empresaId: E, nome: "Emp Docs", cidade: "X", uf: "SE" } });
  const sit = await prisma.workflowSituacao.create({ data: { empresaId: E, processo: "PRECADASTRO", nome: "Nova", ordem: 0 } });
  pcId = (
    await prisma.preCadastro.create({
      data: { empresaId: E, pessoaId: c.leads.lead1.pessoaId, empreendimentoId: emp.id, corretorId: c.usuarios.corretor1.id, situacaoId: sit.id, rendaComprovada: 5000 },
    })
  ).id;
  const r = await gerarLinkEnvioDocumentos(c.ctx.corretor1, pcId);
  if (!r.ok) throw new Error(r.erro);
  token = r.token;
});
afterAll(() => limparCenario(c));

describe("envio de documentos pelo link público", () => {
  it("grava o arquivo no armazenamento (não no banco) e a equipe consegue abrir", async () => {
    const arquivo = new File([PNG], "rg frente.png", { type: "image/png" });
    const r = await registrarDocumentoPublico(token, { tipo: "RG", categoriaPessoa: "PF", arquivo });
    expect(r.ok).toBe(true);
    const d = await prisma.documento.findFirstOrThrow({ where: { entidadeId: pcId, tipo: "RG" } });
    expect(d.url.startsWith("local:") || d.url.startsWith("supabase:")).toBe(true);
    expect(d).toMatchObject({ mimeType: "image/png", tamanho: PNG.length, categoriaPessoa: "PF" });
    const aberto = await abrirArquivo(d.url);
    expect("conteudo" in aberto && aberto.conteudo.equals(PNG)).toBe(true);
    expect(await prisma.notificacao.count({ where: { usuarioId: c.usuarios.corretor1.id } })).toBeGreaterThan(0);
  });

  it("recusa formato não aceito, arquivo grande e link inválido", async () => {
    const html = new File(["<script>alert(1)</script>"], "x.html", { type: "text/html" });
    expect(await registrarDocumentoPublico(token, { tipo: "RG", arquivo: html })).toMatchObject({ ok: false });
    const grande = new File([new Uint8Array(4 * 1024 * 1024)], "grande.pdf", { type: "application/pdf" });
    expect(await registrarDocumentoPublico(token, { tipo: "RG", arquivo: grande })).toMatchObject({ ok: false });
    const pdf = new File(["%PDF-1.4"], "a.pdf", { type: "application/pdf" });
    expect(await registrarDocumentoPublico("token-inexistente", { tipo: "RG", arquivo: pdf })).toMatchObject({ ok: false, erro: "Link inválido ou expirado." });
  });

  it("documentos antigos gravados como data URL continuam abrindo", async () => {
    const aberto = await abrirArquivo(`data:image/png;base64,${PNG.toString("base64")}`);
    expect("conteudo" in aberto && aberto.conteudo.equals(PNG)).toBe(true);
  });
});
