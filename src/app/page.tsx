import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Building2,
  Check,
  FileSpreadsheet,
  LayoutGrid,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { PAINEIS, TODOS_OS_PERFIS } from "@/lib/paineis";
import { formatarMoeda } from "@/lib/format";
import { PLANOS_SAAS } from "@/modules/saas/planos.regras";
import { Logo } from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const RECURSOS = [
  {
    icone: Building2,
    titulo: "Lançamentos e Imóveis Avulsos",
    texto: "Espelho de vendas em tempo real, tabelas de preço, reservas com trava única e carteira de revenda integrada por XML (ZAP, VivaReal e OLX).",
  },
  {
    icone: Users,
    titulo: "Roleta de Leads e Plantão PDV",
    texto: "Recepção do estande com Corretor da Vez, check-in de plantão, webhooks para site/Meta Ads e templates de WhatsApp em 1 clique.",
  },
  {
    icone: ShieldCheck,
    titulo: "Crédito, Repasse e Comissões",
    texto: "Painel exclusivo do correspondente bancário (CCA), chat interno, kanban de repasses, regras de comissão, lotes de pagamento, distrato e cessão.",
  },
  {
    icone: LayoutGrid,
    titulo: "Portal do Cliente e Pós-venda",
    texto: "Unidades, 2ª via de boletos, evolução da obra por etapa, chamados de assistência técnica com vistoria e pesquisas de satisfação NPS.",
  },
  {
    icone: Sparkles,
    titulo: "Assistente de IA + Proposta PDF",
    texto: "Qualificação inicial de leads (SDR IA), leitura automática de documentos e propostas comerciais prontas em PDF para envio no WhatsApp.",
  },
  {
    icone: FileSpreadsheet,
    titulo: "Multi-empresa SaaS e Relatórios",
    texto: "Isolamento total de dados, 2FA, importador CSV, relatórios gerenciais exportáveis para Excel e conformidade LGPD.",
  },
];

export default async function Home() {
  const session = await auth();
  const u = session?.user;
  if (u?.id) {
    if (u.superAdmin) redirect("/super-admin");
    if (u.perfilAtivo) redirect(PAINEIS[u.perfilAtivo].rota);
    if (u.perfis.length === 1) redirect(PAINEIS[u.perfis[0]].rota);
    redirect("/escolher-painel");
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Cabeçalho */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <Link href="/" aria-label="NT CRM">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#recursos" className="hover:text-foreground">
              Recursos
            </a>
            <a href="#paineis" className="hover:text-foreground">
              6 Painéis
            </a>
            <a href="#planos" className="hover:text-foreground">
              Planos
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/login">Entrar</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/cadastro">Testar grátis</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b bg-muted/30 py-20 px-4">
          <div className="mx-auto max-w-4xl text-center">
            <Badge variant="secondary" className="mb-4">
              CRM Imobiliário Completo · Multi-empresa · Instalável no celular (PWA)
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
              Do primeiro lead à entrega das chaves, <span className="text-primary">tudo em um só lugar.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">
              Gestão comercial, espelho de vendas, correspondente bancário, plantão PDV, comissões, Portal do Cliente e IA em uma única plataforma feita para imobiliárias e incorporadoras.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg">
                <Link href="/cadastro">
                  Começar 14 dias grátis <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/login">Já tenho conta</Link>
              </Button>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">Sem cartão de crédito · Configure sua empresa em menos de 1 minuto</p>
          </div>
        </section>

        {/* 6 Painéis */}
        <section id="paineis" className="py-16 px-4">
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 text-center">
              <h2 className="text-2xl font-bold sm:text-3xl">Um único sistema, 6 painéis dedicados</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Cada perfil acessa exatamente o que precisa — e o Gestor alterna entre todos os painéis em 1 clique.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {TODOS_OS_PERFIS.map((p) => (
                <Card key={p}>
                  <CardHeader>
                    <CardTitle className="text-base">{PAINEIS[p].nome}</CardTitle>
                    <CardDescription>{PAINEIS[p].descricao}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Recursos */}
        <section id="recursos" className="border-y bg-muted/30 py-16 px-4">
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 text-center">
              <h2 className="text-2xl font-bold sm:text-3xl">Tudo que sua operação imobiliária precisa</h2>
              <p className="mt-2 text-sm text-muted-foreground">Substitua planilhas e ferramentas desconectadas por um fluxo integrado.</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {RECURSOS.map((r) => (
                <Card key={r.titulo}>
                  <CardHeader>
                    <r.icone className="mb-2 size-6 text-primary" />
                    <CardTitle className="text-base">{r.titulo}</CardTitle>
                    <CardDescription className="text-sm">{r.texto}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Planos */}
        <section id="planos" className="py-16 px-4">
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 text-center">
              <h2 className="text-2xl font-bold sm:text-3xl">Planos transparentes</h2>
              <p className="mt-2 text-sm text-muted-foreground">Comece grátis por 14 dias e evolua conforme sua equipe cresce.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {PLANOS_SAAS.map((p) => {
                const destaque = p.codigo === "profissional";
                return (
                  <Card key={p.codigo} className={destaque ? "border-primary shadow-sm" : ""}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between text-base">
                        {p.nome}
                        {destaque && <Badge>Mais escolhido</Badge>}
                      </CardTitle>
                      <CardDescription>{p.descricao}</CardDescription>
                      <p className="pt-2 text-2xl font-bold">
                        {p.valorMensal === 0 ? "Grátis" : `${formatarMoeda(p.valorMensal)}/mês`}
                      </p>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                      <ul className="grid gap-1.5 text-xs text-muted-foreground">
                        {p.destaques.map((d) => (
                          <li key={d} className="flex items-center gap-1.5">
                            <Check className="size-3.5 text-emerald-600" /> {d}
                          </li>
                        ))}
                      </ul>
                      <Button asChild size="sm" variant={destaque ? "default" : "outline"} className="w-full">
                        <Link href="/cadastro">Começar agora</Link>
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Rodapé estilo NT Labs */}
      <footer
        className="border-t border-zinc-800 bg-[#0b0c10] text-zinc-400"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm">
          <a
            href="https://ntlabs.dev.br"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2.5 transition-opacity hover:opacity-90"
          >
            <Logo compacto />
            <span className="font-bold tracking-tight text-white">NT Labs</span>
          </a>

          <p className="text-center text-xs text-zinc-400 sm:text-sm">
            © {new Date().getFullYear()} NT Labs · Desenvolvido por{" "}
            <a
              href="https://ntlabs.dev.br"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-white underline underline-offset-4 hover:text-primary"
            >
              Bruno Freitas
            </a>
          </p>

          <div className="flex flex-wrap gap-4 text-xs">
            <Link href="/termos" className="hover:text-white hover:underline">
              Termos de Uso
            </Link>
            <Link href="/privacidade" className="hover:text-white hover:underline">
              Privacidade (LGPD)
            </Link>
            <Link href="/login" className="hover:text-white hover:underline">
              Entrar
            </Link>
            <Link href="/cadastro" className="hover:text-white hover:underline">
              Criar conta
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
