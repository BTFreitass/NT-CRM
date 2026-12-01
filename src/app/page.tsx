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
import { ShowcaseSistema } from "@/components/landing/ShowcaseSistema";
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
      {/* Cabeçalho glass escuro combinando com o Hero */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b0c10]/90 text-white backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <Link href="/" aria-label="NT CRM">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-zinc-400 md:flex">
            <a href="#preview" className="transition-colors hover:text-white">
              Ver por dentro
            </a>
            <a href="#paineis" className="transition-colors hover:text-white">
              6 Painéis
            </a>
            <a href="#recursos" className="transition-colors hover:text-white">
              Recursos
            </a>
            <a href="#planos" className="transition-colors hover:text-white">
              Planos
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="text-zinc-200 hover:bg-white/10 hover:text-white">
              <Link href="/login">Entrar</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/cadastro">Testar grátis</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero escuro estilo NT Labs + Showcase interativo do sistema */}
        <section
          id="preview"
          className="relative overflow-hidden border-b border-zinc-800 bg-[#0b0c10] px-4 pt-16 pb-20 text-white"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 65% 45% at 50% 0%, rgba(227, 38, 28, 0.22), transparent 70%), radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)",
            backgroundSize: "100% 100%, 24px 24px",
          }}
        >
          <div className="mx-auto max-w-5xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3.5 py-1 text-xs font-medium text-red-300">
              <Sparkles className="size-3.5" />
              CRM Imobiliário Completo · Multi-empresa · Instalável no celular (PWA)
            </span>
            <h1 className="mx-auto mt-5 max-w-4xl text-4xl font-bold tracking-tight sm:text-6xl">
              Do primeiro lead à entrega das chaves,{" "}
              <span className="bg-gradient-to-r from-[#e3261c] to-rose-400 bg-clip-text text-transparent">
                tudo em um só lugar.
              </span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base text-zinc-400 sm:text-lg">
              Espelho de vendas, correspondente bancário, plantão PDV, roleta de leads, comissões, Portal do Cliente e IA em uma única plataforma feita para imobiliárias e incorporadoras.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg" className="h-11 px-6 shadow-lg shadow-primary/25">
                <Link href="/cadastro">
                  Começar 14 dias grátis <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-11 border-white/15 bg-white/5 px-6 text-white hover:bg-white/10 hover:text-white"
              >
                <Link href="/login">Entrar no sistema</Link>
              </Button>
            </div>
            <p className="mt-3 text-xs text-zinc-500">Sem cartão de crédito · Ative sua empresa em menos de 1 minuto</p>

            {/* Showcase interativo das telas do sistema */}
            <ShowcaseSistema />
          </div>
        </section>

        {/* Faixa de indicadores */}
        <section className="border-b bg-muted/40 py-8 px-4">
          <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 text-center sm:grid-cols-4">
            {[
              { num: "6", label: "Painéis integrados" },
              { num: "100%", label: "Isolamento multi-empresa" },
              { num: "XML + IA", label: "Portais e atendimento" },
              { num: "14 dias", label: "Avaliação gratuita" },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-2xl font-bold text-primary sm:text-3xl">{item.num}</p>
                <p className="mt-1 text-xs text-muted-foreground">{item.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 6 Painéis */}
        <section id="paineis" className="py-18 px-4">
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 text-center">
              <Badge variant="outline" className="mb-2">
                Arquitetura unificada
              </Badge>
              <h2 className="text-2xl font-bold sm:text-3xl">Um único sistema, 6 painéis dedicados</h2>
              <p className="mx-auto mt-2 max-w-2xl text-sm text-muted-foreground">
                Cada perfil acessa exatamente o que precisa com escopo de dados próprio — e o Gestor alterna entre todos os painéis em 1 clique.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {TODOS_OS_PERFIS.map((p, idx) => (
                <Card key={p} className="transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
                  <CardHeader>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                        0{idx + 1}
                      </span>
                      <Badge variant="secondary" className="text-[10px]">
                        {PAINEIS[p].rota}
                      </Badge>
                    </div>
                    <CardTitle className="text-base">{PAINEIS[p].nome}</CardTitle>
                    <CardDescription>{PAINEIS[p].descricao}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Recursos */}
        <section id="recursos" className="border-y bg-muted/30 py-18 px-4">
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 text-center">
              <Badge variant="outline" className="mb-2">
                Ciclo completo
              </Badge>
              <h2 className="text-2xl font-bold sm:text-3xl">Tudo que sua operação imobiliária precisa</h2>
              <p className="mt-2 text-sm text-muted-foreground">Substitua planilhas e ferramentas desconectadas por um fluxo integrado.</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {RECURSOS.map((r) => (
                <Card key={r.titulo} className="transition-all hover:border-primary/40 hover:shadow-sm">
                  <CardHeader>
                    <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <r.icone className="size-5" />
                    </div>
                    <CardTitle className="text-base">{r.titulo}</CardTitle>
                    <CardDescription className="text-sm leading-relaxed">{r.texto}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Planos */}
        <section id="planos" className="py-18 px-4">
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 text-center">
              <Badge variant="outline" className="mb-2">
                Sem surpresas
              </Badge>
              <h2 className="text-2xl font-bold sm:text-3xl">Planos transparentes</h2>
              <p className="mt-2 text-sm text-muted-foreground">Comece grátis por 14 dias e evolua conforme sua equipe cresce.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {PLANOS_SAAS.map((p) => {
                const destaque = p.codigo === "ilimitado";
                return (
                  <Card key={p.codigo} className={destaque ? "border-primary ring-1 ring-primary/30 shadow-md" : ""}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between text-base">
                        {p.nome}
                        {destaque && <Badge>Melhor custo-benefício</Badge>}
                        {p.codigo === "profissional" && <Badge variant="secondary">Popular</Badge>}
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

        {/* CTA final */}
        <section className="px-4 pb-16">
          <div
            className="mx-auto max-w-5xl rounded-2xl border border-zinc-800 bg-[#0b0c10] px-6 py-12 text-center text-white shadow-xl"
            style={{
              backgroundImage: "radial-gradient(ellipse 60% 80% at 50% 100%, rgba(227, 38, 28, 0.25), transparent 70%)",
            }}
          >
            <h2 className="text-2xl font-bold sm:text-3xl">Pronto para organizar suas vendas de ponta a ponta?</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-400">
              Crie a conta da sua imobiliária agora mesmo com 14 dias grátis, workflow pronto e todos os 6 painéis liberados.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg">
                <Link href="/cadastro">
                  Criar conta grátis <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white"
              >
                <Link href="/login">Acessar minha conta</Link>
              </Button>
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
