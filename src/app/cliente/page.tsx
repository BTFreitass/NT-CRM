import type { Metadata } from "next";
import Link from "next/link";
import { Building2, FileText, HardHat, Receipt, Wrench } from "lucide-react";
import { exigirContexto } from "@/lib/auth";
import { formatarData, formatarMoeda } from "@/lib/format";
import { resumoPortalCliente } from "@/modules/posvenda/portal.service";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormPesquisaCliente } from "@/components/cliente/AcoesCliente";

export const metadata: Metadata = { title: "Portal do Cliente" };

export default async function PortalClientePage() {
  const ctx = await exigirContexto("CLIENTE");
  const dados = await resumoPortalCliente(ctx);

  if (!dados.vinculado) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Bem-vindo ao Portal do Cliente</CardTitle>
          <CardDescription>Seu usuário ainda não está vinculado a um cadastro de comprador. Fale com o atendimento.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const boletosAbertos = dados.boletos.filter((b) => b.statusEfetivo === "ABERTO" || b.statusEfetivo === "VENCIDO");
  const chamadosAbertos = dados.chamados.filter((c) => c.status !== "CONCLUIDO" && c.status !== "CANCELADO");

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Olá, {ctx.nome.split(" ")[0]}!</h1>
        <p className="text-sm text-muted-foreground">Acompanhe sua unidade, boletos, evolução da obra e chamados de pós-venda.</p>
      </div>

      {/* Cards de resumo */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Building2 className="size-4" /> Minhas unidades
            </CardDescription>
            <CardTitle className="text-2xl">{dados.reservas.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild size="sm" variant="link" className="px-0">
              <Link href="/cliente/unidades">Ver detalhes →</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Receipt className="size-4" /> Boletos em aberto
            </CardDescription>
            <CardTitle className="text-2xl">{boletosAbertos.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild size="sm" variant="link" className="px-0">
              <Link href="/cliente/financeiro">Abrir financeiro →</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <HardHat className="size-4" /> Andamento da obra
            </CardDescription>
            <CardTitle className="text-2xl">
              {dados.reservas[0]?.unidade.bloco.etapa.empreendimento.percentualObra ?? 0}%
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild size="sm" variant="link" className="px-0">
              <Link href="/cliente/obra">Ver cronograma →</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Wrench className="size-4" /> Chamados ativos
            </CardDescription>
            <CardTitle className="text-2xl">{chamadosAbertos.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild size="sm" variant="link" className="px-0">
              <Link href="/cliente/chamados">Assistência técnica →</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Pesquisas pendentes */}
      {dados.pesquisasPendentes.length > 0 && (
        <Card className="border-primary/40">
          <CardHeader>
            <CardTitle className="text-base">Sua opinião é muito importante</CardTitle>
            <CardDescription>De 0 a 10, quanto você recomendaria nossa empresa para um amigo?</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {dados.pesquisasPendentes.map((p) => (
              <FormPesquisaCliente key={p.id} pesquisaId={p.id} etapa={p.etapa} />
            ))}
          </CardContent>
        </Card>
      )}

      {/* Próximos boletos e documentos */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Próximos vencimentos</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
            {boletosAbertos.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum boleto em aberto.</p>
            ) : (
              boletosAbertos.slice(0, 5).map((b) => (
                <div key={b.id} className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
                  <div>
                    <p className="font-medium">{b.descricao}</p>
                    <p className="text-xs text-muted-foreground">Vence em {formatarData(b.vencimento)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{formatarMoeda(b.valor)}</span>
                    <Badge variant={b.statusEfetivo === "VENCIDO" ? "destructive" : "secondary"}>{b.statusEfetivo}</Badge>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="size-4" /> Documentos da sua compra
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
            {dados.documentos.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum documento anexado ainda.</p>
            ) : (
              dados.documentos.slice(0, 6).map((d) => (
                <div key={d.id} className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
                  <span className="truncate">{d.nomeArquivo}</span>
                  <Button asChild size="sm" variant="outline">
                    <a href={`/api/documentos/${d.id}`} target="_blank" rel="noreferrer">
                      Baixar
                    </a>
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
