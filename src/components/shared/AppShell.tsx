import Link from "next/link";
import type { Perfil } from "@/generated/prisma/enums";
import { Logo } from "@/components/shared/Logo";
import { TopMenu } from "@/components/shared/TopMenu";
import { BuscaGlobal } from "@/components/shared/BuscaGlobal";
import { SinoNotificacoes } from "@/components/shared/SinoNotificacoes";
import { MenuUsuario } from "@/components/shared/MenuUsuario";
import { PAINEIS, menuDoPainel } from "@/lib/paineis";
import { exigirContexto } from "@/lib/auth";
import { listarNotificacoes } from "@/modules/notificacoes/notificacoes.service";
import { auth } from "@/lib/auth";

/** Moldura comum dos 6 painéis: menu superior, busca, notificações e avatar. */
export async function AppShell({ perfil, children }: { perfil: Perfil; children: React.ReactNode }) {
  const ctx = await exigirContexto(perfil);
  const [session, notificacoes] = await Promise.all([auth(), listarNotificacoes(ctx)]);
  const perfis = session?.user.perfis ?? [perfil];
  const painel = PAINEIS[perfil];

  return (
    <div className="flex min-h-screen flex-col bg-muted/30">
      <header className="no-print sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-3 px-4">
          <Link href={painel.rota} className="flex items-center gap-2" aria-label="Início">
            <Logo className="hidden sm:inline-flex" />
            <Logo compacto className="sm:hidden" />
          </Link>
          <span className="hidden rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary md:inline">
            {painel.nome}
          </span>
          <TopMenu itens={menuDoPainel(perfil)} />
          <div className="ml-auto flex items-center gap-1">
            <BuscaGlobal perfil={perfil} />
            <SinoNotificacoes
              perfil={perfil}
              naoLidas={notificacoes.naoLidas}
              itens={notificacoes.itens.map((n) => ({
                id: n.id,
                titulo: n.titulo,
                texto: n.texto,
                link: n.link,
                lida: n.lida,
                criadoEm: n.criadoEm.toISOString(),
              }))}
            />
            <MenuUsuario nome={ctx.nome} email={ctx.email} perfilAtual={perfil} perfis={perfis} />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6">{children}</main>
    </div>
  );
}
