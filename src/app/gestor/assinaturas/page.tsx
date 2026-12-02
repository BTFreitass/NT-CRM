import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarAssinaturas } from "@/modules/assinatura/assinatura.service";
import { PainelAssinaturas } from "./PainelAssinaturas";

export const metadata: Metadata = { title: "Assinatura Eletrônica" };

export default async function GestorAssinaturasPage() {
  const ctx = await exigirContexto("GESTOR");
  const docs = await listarAssinaturas(ctx);
  return (
    <PainelAssinaturas
      documentos={docs.map((d) => ({
        id: d.id,
        token: d.token,
        titulo: d.titulo,
        signatarioNome: d.signatarioNome,
        signatarioEmail: d.signatarioEmail,
        status: d.status,
        hashSha256: d.hashSha256,
        assinadoEm: d.assinadoEm ? d.assinadoEm.toISOString() : null,
        criadoEm: d.criadoEm.toISOString(),
      }))}
    />
  );
}
