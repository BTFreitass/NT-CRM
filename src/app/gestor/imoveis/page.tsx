import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarImoveisAvulsos } from "@/modules/imoveis/imoveis.service";
import { PainelImoveisAvulsos } from "@/components/imoveis/PainelImoveisAvulsos";

export const metadata: Metadata = { title: "Imóveis avulsos e revenda" };

export default async function ImoveisGestorPage() {
  const ctx = await exigirContexto("GESTOR");
  const { slug, imoveis } = await listarImoveisAvulsos(ctx);
  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Imóveis avulsos e revenda</h1>
        <p className="text-sm text-muted-foreground">Carteira de imóveis de terceiros (venda e locação) integrada por XML aos portais.</p>
      </div>
      <PainelImoveisAvulsos
        slug={slug}
        podeAlterarStatus
        imoveis={imoveis.map((i) => ({
          id: i.id,
          codigo: i.codigo,
          titulo: i.titulo,
          tipo: i.tipo,
          finalidade: i.finalidade,
          status: i.status,
          valorVenda: i.valorVenda ? Number(i.valorVenda) : null,
          valorLocacao: i.valorLocacao ? Number(i.valorLocacao) : null,
          areaUtil: i.areaUtil ? Number(i.areaUtil) : null,
          quartos: i.quartos,
          vagas: i.vagas,
          bairro: i.bairro,
          cidade: i.cidade,
          uf: i.uf,
          proprietarioNome: i.proprietarioNome,
          publicarPortais: i.publicarPortais,
          captadorNome: i.captador?.nome ?? null,
        }))}
      />
    </div>
  );
}
