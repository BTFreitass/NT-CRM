"use server";

import { revalidatePath } from "next/cache";
import type { Perfil } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { PAINEIS } from "@/lib/paineis";
import { prisma } from "@/lib/prisma";
import { executar, type Resultado } from "@/lib/result";

const num = (v: string | number) => {
  if (typeof v === "number") return v;
  return Number(v.replace(/\./g, "").replace(",", ".")) || 0;
};

export async function criarLocacaoAction(
  perfil: Perfil,
  dados: {
    imovelReferencia: string;
    proprietarioNome: string;
    inquilinoNome: string;
    inquilinoTelefone?: string;
    valorAluguel: string;
    taxaAdmPercentual: string;
    diaVencimento: string;
    indiceReajuste: string;
    inicioVigencia: string;
    fimVigencia: string;
    observacoes?: string;
  },
): Promise<Resultado<string>> {
  return executar(async () => {
    const ctx = await exigirContexto(perfil);
    const aluguel = num(dados.valorAluguel);
    if (!dados.imovelReferencia.trim() || !dados.proprietarioNome.trim() || !dados.inquilinoNome.trim() || aluguel <= 0) {
      throw new Error("Preencha imóvel, proprietário, inquilino e valor do aluguel.");
    }
    const taxa = Math.min(50, Math.max(0, num(dados.taxaAdmPercentual)));
    const dia = Math.min(28, Math.max(1, Math.round(num(dados.diaVencimento)) || 10));
    const inicio = new Date(`${dados.inicioVigencia}T00:00:00`);
    const fim = new Date(`${dados.fimVigencia}T00:00:00`);
    if (Number.isNaN(inicio.getTime()) || Number.isNaN(fim.getTime())) {
      throw new Error("Informe datas válidas de início e fim da vigência.");
    }

    const criado = await prisma.contratoLocacao.create({
      data: {
        empresaId: ctx.empresaId,
        imovelReferencia: dados.imovelReferencia.trim(),
        proprietarioNome: dados.proprietarioNome.trim(),
        inquilinoNome: dados.inquilinoNome.trim(),
        inquilinoTelefone: dados.inquilinoTelefone?.trim() || null,
        valorAluguel: aluguel,
        taxaAdmPercentual: taxa,
        diaVencimento: dia,
        indiceReajuste: dados.indiceReajuste || "IGP-M",
        inicioVigencia: inicio,
        fimVigencia: fim,
        observacoes: dados.observacoes?.trim() || null,
      },
    });
    revalidatePath(PAINEIS[perfil].rota, "layout");
    return criado.id;
  });
}

export async function aplicarReajusteLocacaoAction(
  perfil: Perfil,
  id: string,
  percentual: number,
): Promise<Resultado<number>> {
  return executar(async () => {
    const ctx = await exigirContexto(perfil);
    const contrato = await prisma.contratoLocacao.findFirst({ where: { id, empresaId: ctx.empresaId } });
    if (!contrato) throw new Error("Contrato de locação não encontrado.");
    const novoValor = Number((Number(contrato.valorAluguel) * (1 + percentual / 100)).toFixed(2));
    await prisma.contratoLocacao.update({
      where: { id: contrato.id },
      data: { valorAluguel: novoValor },
    });
    revalidatePath(PAINEIS[perfil].rota, "layout");
    return novoValor;
  });
}

export async function atualizarStatusLocacaoAction(
  perfil: Perfil,
  id: string,
  campo: "vistoriaEntrada" | "vistoriaSaida" | "status",
  valor: string,
): Promise<Resultado<undefined>> {
  return executar(async () => {
    const ctx = await exigirContexto(perfil);
    const contrato = await prisma.contratoLocacao.findFirst({ where: { id, empresaId: ctx.empresaId } });
    if (!contrato) throw new Error("Contrato de locação não encontrado.");
    await prisma.contratoLocacao.update({
      where: { id: contrato.id },
      data: { [campo]: valor },
    });
    revalidatePath(PAINEIS[perfil].rota, "layout");
    return undefined;
  });
}
