import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarImoveisAvulsos } from "@/modules/imoveis/imoveis.service";
import { PainelImoveisAvulsos } from "@/components/imoveis/PainelImoveisAvulsos";

export const metadata: Metadata = { title: "Imóveis avulsos" };

export default async function ImoveisCorretorPage() {
  const ctx = await exigirContexto("CORRETOR");
  const { slug, imoveis } = await listarImoveisAvulsos(ctx);
  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Imóveis avulsos e revenda</h1>
        <p className="text-sm text-muted-foreground">Capte e consulte imóveis de terceiros disponíveis para venda e locação.</p>
      </div>
      <PainelImoveisAvulsos
        slug={slug}
        podeAlterarStatus={false}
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
