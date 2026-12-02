import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarSeguros } from "@/modules/operacional/operacional.service";
import { PainelSeguros } from "@/components/operacional/PainelSeguros";

export const metadata: Metadata = { title: "Seguros Imobiliários" };

export default async function GestorSegurosPage() {
  const ctx = await exigirContexto("GESTOR");
  const seguros = await listarSeguros(ctx);
  return (
    <PainelSeguros
      seguros={seguros.map((s) => ({
        id: s.id,
        tipo: s.tipo,
        seguradora: s.seguradora,
        apolice: s.apolice,
        clienteNome: s.clienteNome,
        imovelReferencia: s.imovelReferencia,
        valorPremio: Number(s.valorPremio),
        vigenciaInicio: s.vigenciaInicio.toISOString(),
        vigenciaFim: s.vigenciaFim.toISOString(),
        status: s.status,
      }))}
    />
  );
}
