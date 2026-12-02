import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarChaves } from "@/modules/operacional/operacional.service";
import { PainelChaves } from "@/components/operacional/PainelChaves";

export const metadata: Metadata = { title: "Quadro de Chaves" };

export default async function GestorChavesPage() {
  const ctx = await exigirContexto("GESTOR");
  const chaves = await listarChaves(ctx);
  return (
    <PainelChaves
      perfil="GESTOR"
      nomePadrao={ctx.nome}
      chaves={chaves.map((c) => ({
        id: c.id,
        codigoChave: c.codigoChave,
        imovelTitulo: c.imovelTitulo,
        responsavelNome: c.responsavelNome,
        finalidade: c.finalidade,
        status: c.status,
        retiradaEm: c.retiradaEm.toISOString(),
        previsaoDevolucao: c.previsaoDevolucao ? c.previsaoDevolucao.toISOString() : null,
        devolvidaEm: c.devolvidaEm ? c.devolvidaEm.toISOString() : null,
      }))}
    />
  );
}
