import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Building2, CheckCircle2, Home, Scale } from "lucide-react";
import { formatarMoeda } from "@/lib/format";
import { obterComparacaoImoveis } from "@/modules/vitrine/comparador.service";
import { Logo } from "@/components/shared/Logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Comparativo de Imóveis · NT CRM" };

export default async function CompararImoveisPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ itens?: string }>;
}) {
  const { slug } = await params;
  const { itens: itensRaw } = await searchParams;
  const dados = await obterComparacaoImoveis(slug, itensRaw);
  if (!dados) notFound();

  const { empresa, itens } = dados;
  const menorValor = itens.length > 0 ? Math.min(...itens.map((i) => i.valor)) : null;
  const menorM2 =
    itens.some((i) => i.precoM2 !== null)
      ? Math.min(...itens.filter((i) => i.precoM2 !== null).map((i) => i.precoM2!))
      : null;

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-[#0b0c10] text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Logo compacto />
            <div>
              <p className="font-bold leading-tight">{empresa.nome}</p>
              <p className="text-[11px] text-zinc-400">Comparativo personalizado de imóveis</p>
            </div>
          </div>
          <Link
            href={`/vitrine/${empresa.slug}`}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white"
          >
            <ArrowLeft className="size-3.5" /> Ver todos os imóveis
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
              <Scale className="size-6 text-primary" />
              Comparativo Lado a Lado
            </h1>
            <p className="text-sm text-muted-foreground">
              Compare valor, área, preço por m², entrada e parcela estimada para escolher a melhor opção.
            </p>
          </div>
          <Button asChild size="sm">
            <Link href={`/vitrine/${empresa.slug}#contato`}>Falar com um consultor</Link>
          </Button>
        </div>

        {itens.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              Nenhum imóvel selecionado para comparação. Volte à vitrine ou peça ao seu corretor o link com as opções selecionadas.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {itens.map((im) => {
              const ehMenorValor = menorValor !== null && im.valor === menorValor;
              const ehMelhorM2 = menorM2 !== null && im.precoM2 === menorM2;
              return (
                <Card key={im.chave} className={ehMenorValor ? "border-primary/50 shadow-md" : ""}>
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="outline" className="gap-1 text-[10px]">
                        {im.tipo === "LANCAMENTO" ? <Building2 className="size-3" /> : <Home className="size-3" />}
                        {im.tipo === "LANCAMENTO" ? "Lançamento" : "Imóvel Avulso"}
                      </Badge>
                      {ehMenorValor && (
                        <Badge className="gap-1 bg-emerald-600 text-[10px]">
                          <CheckCircle2 className="size-3" /> Menor valor
                        </Badge>
                      )}
                      {!ehMenorValor && ehMelhorM2 && (
                        <Badge variant="secondary" className="text-[10px]">
                          Melhor R$/m²
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="mt-2 text-lg">{im.titulo}</CardTitle>
                    <CardDescription>
                      {im.subtitulo} · {im.local}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-3 text-sm">
                    <div className="flex items-center justify-between border-b pb-2">
                      <span className="text-muted-foreground">Valor do imóvel</span>
                      <span className="text-base font-bold">{formatarMoeda(im.valor)}</span>
                    </div>
                    <div className="flex items-center justify-between border-b pb-2">
                      <span className="text-muted-foreground">Área privativa / útil</span>
                      <span className="font-medium">{im.areaM2 ? `${im.areaM2} m²` : "—"}</span>
                    </div>
                    <div className="flex items-center justify-between border-b pb-2">
                      <span className="text-muted-foreground">Preço por m²</span>
                      <span className="font-medium">{im.precoM2 ? `${formatarMoeda(im.precoM2)}/m²` : "—"}</span>
                    </div>
                    <div className="flex items-center justify-between border-b pb-2">
                      <span className="text-muted-foreground">Entrada estimada (20%)</span>
                      <span className="font-medium">{formatarMoeda(im.entradaEstimada)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Parcela estimada (360m)</span>
                      <span className="font-bold text-primary">{formatarMoeda(im.parcelaEstimada)}/mês</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
        <p className="mt-6 text-center text-xs text-muted-foreground">
          Valores e parcelas são estimativas de referência (80% financiado em 360 meses) sujeitas à aprovação de crédito e tabela vigente.
        </p>
      </main>
    </div>
  );
}
