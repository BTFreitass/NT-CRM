import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { exigirContexto } from "@/lib/auth";
import { listarImoveisAvulsos } from "@/modules/imoveis/imoveis.service";
import { PainelImoveisAvulsos } from "@/components/imoveis/PainelImoveisAvulsos";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Imóveis avulsos e revenda" };

export default async function ImoveisGestorPage() {
  const ctx = await exigirContexto("GESTOR");
  const { slug, imoveis } = await listarImoveisAvulsos(ctx);
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Imóveis avulsos e revenda</h1>
          <p className="text-sm text-muted-foreground">
            Carteira de imóveis de terceiros (venda e locação) integrada por XML aos portais e à sua Vitrine Pública.
          </p>
        </div>
        {slug && (
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm" className="gap-1.5">
              <Link href={`/anuncie/${slug}`} target="_blank">
                <ExternalLink className="size-4" />
                Link Anuncie seu Imóvel
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="gap-1.5">
              <Link href={`/vitrine/${slug}`} target="_blank">
                <ExternalLink className="size-4" />
                Abrir Vitrine Pública
              </Link>
            </Button>
          </div>
        )}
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
