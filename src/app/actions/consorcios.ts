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

export async function criarCotaConsorcioAction(
  perfil: Perfil,
  dados: {
    clienteNome: string;
    clienteTelefone?: string;
    administradora: string;
    grupo?: string;
    cota?: string;
    valorCarta: number | string;
    embutidoPct: number | string;
    taxaAdmPct: number | string;
    taxaAdesaoPct: number | string;
    modoAdesao: string;
    fundoReservaPct: number | string;
    seguroMensalPct: number | string;
    reducaoParcelaPct: number | string;
    assembleiasRealizadas: number | string;
    prazoRestante: number | string;
    mesContemplacaoSimulado: number | string;
    lanceLivreProprio: number | string;
    valorParcela: number | string;
    dataAssembleia?: string;
    status?: string;
    observacoes?: string;
  },
): Promise<Resultado<string>> {
  return executar(async () => {
    const ctx = await exigirContexto(perfil);
    const clienteNome = dados.clienteNome.trim();
    const valorCarta = num(dados.valorCarta);
    if (clienteNome.length < 2) throw new Error("Informe o nome do cliente.");
    if (valorCarta <= 0) throw new Error("Informe o valor da carta de crédito.");

    const dataAss = dados.dataAssembleia?.trim() ? new Date(`${dados.dataAssembleia}T10:00:00`) : null;

    const criada = await prisma.consorcioCota.create({
      data: {
        empresaId: ctx.empresaId,
        corretorId: ctx.usuarioId,
        clienteNome,
        clienteTelefone: dados.clienteTelefone?.trim() || null,
        administradora: dados.administradora.trim() || "Embracon",
        grupo: dados.grupo?.trim() || null,
        cota: dados.cota?.trim() || null,
        valorCarta,
        embutidoPct: num(dados.embutidoPct),
        taxaAdmPct: num(dados.taxaAdmPct),
        taxaAdesaoPct: num(dados.taxaAdesaoPct),
        modoAdesao: dados.modoAdesao || "PRIMEIRA",
        fundoReservaPct: num(dados.fundoReservaPct),
        seguroMensalPct: num(dados.seguroMensalPct),
        reducaoParcelaPct: num(dados.reducaoParcelaPct),
        assembleiasRealizadas: Math.max(0, Math.round(num(dados.assembleiasRealizadas))),
        prazoRestante: Math.max(1, Math.round(num(dados.prazoRestante)) || 120),
        mesContemplacaoSimulado: Math.max(1, Math.round(num(dados.mesContemplacaoSimulado)) || 6),
        lanceLivreProprio: Math.max(0, num(dados.lanceLivreProprio)),
        valorParcela: Math.max(0, num(dados.valorParcela)),
        dataAssembleia: dataAss && !Number.isNaN(dataAss.getTime()) ? dataAss : null,
        status: dados.status || "SIMULACAO",
        observacoes: dados.observacoes?.trim() || null,
      },
    });

    revalidatePath(PAINEIS[perfil].rota, "layout");
    return criada.id;
  });
}

export async function atualizarStatusConsorcioAction(
  perfil: Perfil,
  id: string,
  status: string,
): Promise<Resultado<undefined>> {
  return executar(async () => {
    const ctx = await exigirContexto(perfil);
    const where =
      ctx.perfil === "CORRETOR"
        ? { id, empresaId: ctx.empresaId, corretorId: ctx.usuarioId }
        : { id, empresaId: ctx.empresaId };
    const cota = await prisma.consorcioCota.findFirst({ where });
    if (!cota) throw new Error("Cota de consórcio não encontrada.");
    await prisma.consorcioCota.update({ where: { id: cota.id }, data: { status } });
    revalidatePath(PAINEIS[perfil].rota, "layout");
    return undefined;
  });
}

export async function registrarLanceConsorcioAction(
  perfil: Perfil,
  id: string,
  lanceLivreProprio: number,
  dataAssembleia?: string,
): Promise<Resultado<undefined>> {
  return executar(async () => {
    const ctx = await exigirContexto(perfil);
    const where =
      ctx.perfil === "CORRETOR"
        ? { id, empresaId: ctx.empresaId, corretorId: ctx.usuarioId }
        : { id, empresaId: ctx.empresaId };
    const cota = await prisma.consorcioCota.findFirst({ where });
    if (!cota) throw new Error("Cota de consórcio não encontrada.");
    const dataAss = dataAssembleia?.trim() ? new Date(`${dataAssembleia}T10:00:00`) : cota.dataAssembleia;
    await prisma.consorcioCota.update({
      where: { id: cota.id },
      data: {
        lanceLivreProprio: Math.max(0, lanceLivreProprio),
        dataAssembleia: dataAss && !Number.isNaN(dataAss.getTime()) ? dataAss : null,
      },
    });
    revalidatePath(PAINEIS[perfil].rota, "layout");
    return undefined;
  });
}

export async function excluirCotaConsorcioAction(perfil: Perfil, id: string): Promise<Resultado<undefined>> {
  return executar(async () => {
    const ctx = await exigirContexto(perfil);
    const where =
      ctx.perfil === "CORRETOR"
        ? { id, empresaId: ctx.empresaId, corretorId: ctx.usuarioId }
        : { id, empresaId: ctx.empresaId };
    const cota = await prisma.consorcioCota.findFirst({ where });
    if (!cota) throw new Error("Cota de consórcio não encontrada.");
    await prisma.consorcioCota.delete({ where: { id: cota.id } });
    revalidatePath(PAINEIS[perfil].rota, "layout");
    return undefined;
  });
}
