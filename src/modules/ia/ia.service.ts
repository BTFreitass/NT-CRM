import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { ErroNegocio } from "@/lib/result";
import type { Contexto } from "@/lib/scope";
import {
  extrairDadosDocumentoHeuristica,
  qualificarMensagemHeuristica,
  type DadosDocumentoIA,
  type QualificacaoLeadIA,
} from "./ia.extrator";

async function chamarGeminiJson<T>(prompt: string): Promise<T | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  try {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
        }),
      },
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export async function analisarAtendimentoLeadIA(ctx: Contexto, mensagem: string) {
  const texto = mensagem.trim();
  if (texto.length < 5) throw new ErroNegocio("Informe a mensagem do lead para qualificação.");

  const prompt = `Você é um SDR imobiliário brasileiro. Analise a mensagem abaixo e retorne APENAS JSON com as chaves:
{ "intencao": "COMPRA_IMEDIATA"|"VISITA"|"SIMULACAO"|"DUVIDA", "urgencia": "ALTA"|"MEDIA"|"BAIXA", "tipologiaDesejada": string|null, "rendaEstimada": number|null, "possuiFgts": boolean, "resumo": string, "respostaSugerida": string }
Mensagem do cliente: """${texto}"""`;

  const viaGemini = await chamarGeminiJson<QualificacaoLeadIA>(prompt);
  const provedor = viaGemini ? "GEMINI_API" : "LOCAL_HEURISTICO";
  const resultado = viaGemini ?? qualificarMensagemHeuristica(texto);

  await prisma.analiseIA.create({
    data: {
      empresaId: ctx.empresaId,
      tipo: "ATENDIMENTO_LEAD",
      provedor,
      entrada: texto.slice(0, 2000),
      resultado: resultado as unknown as Prisma.InputJsonValue,
      usuarioId: ctx.usuarioId,
    },
  });

  return { provedor, resultado };
}

export async function lerDocumentoIA(ctx: Contexto, textoDocumento: string) {
  const texto = textoDocumento.trim();
  if (texto.length < 10) throw new ErroNegocio("Cole o texto do documento para extração.");

  const prompt = `Extraia os dados cadastrais do documento imobiliário abaixo e retorne APENAS JSON com as chaves:
{ "tipoDocumento": "COMPROVANTE_RENDA"|"EXTRATO_FGTS"|"IDENTIFICACAO"|"COMPROVANTE_RESIDENCIA"|"OUTRO", "nome": string|null, "cpf": string|null, "rendaMensal": number|null, "telefone": string|null, "email": string|null, "dataDetectada": string|null }
Texto do documento: """${texto}"""`;

  const viaGemini = await chamarGeminiJson<DadosDocumentoIA>(prompt);
  const provedor = viaGemini ? "GEMINI_API" : "LOCAL_HEURISTICO";
  const resultado = viaGemini ?? extrairDadosDocumentoHeuristica(texto);

  await prisma.analiseIA.create({
    data: {
      empresaId: ctx.empresaId,
      tipo: "LEITURA_DOCUMENTO",
      provedor,
      entrada: texto.slice(0, 2000),
      resultado: resultado as unknown as Prisma.InputJsonValue,
      usuarioId: ctx.usuarioId,
    },
  });

  return { provedor, resultado };
}

export async function listarAnalisesIA(ctx: Contexto) {
  return prisma.analiseIA.findMany({
    where: { empresaId: ctx.empresaId },
    include: { usuario: { select: { nome: true } } },
    orderBy: { criadoEm: "desc" },
    take: 20,
  });
}
