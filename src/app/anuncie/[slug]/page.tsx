import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { obterEmpresaAnuncie } from "@/modules/vitrine/anuncie.service";
import { Logo } from "@/components/shared/Logo";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormAnuncie } from "./FormAnuncie";

export const metadata: Metadata = { title: "Anuncie seu imóvel · NT CRM" };

export default async function AnunciePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const empresa = await obterEmpresaAnuncie(slug);
  if (!empresa) notFound();

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-[#0b0c10] text-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Logo compacto />
            <div>
              <p className="font-bold leading-tight">{empresa.nome}</p>
              <p className="text-[11px] text-zinc-400">Captação oficial de imóveis</p>
            </div>
          </div>
          <Link
            href={`/vitrine/${empresa.slug}`}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white"
          >
            <ArrowLeft className="size-3.5" /> Voltar para Vitrine
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Quer vender ou alugar seu imóvel?</CardTitle>
            <CardDescription>
              Cadastre os dados abaixo para a equipe da <strong>{empresa.nome}</strong> avaliar, fotografar e anunciar seu
              imóvel na vitrine oficial e nos principais portais (ZAP, VivaReal e OLX).
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            <FormAnuncie slug={empresa.slug} nomeEmpresa={empresa.nome} />
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 text-emerald-600" />
              Seus dados de contato ficam visíveis apenas para a equipe da {empresa.nome} (conformidade LGPD).
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
