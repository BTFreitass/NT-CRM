"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, Trash2 } from "lucide-react";
import type { Perfil } from "@/generated/prisma/enums";
import { obterAjudaDaRota } from "@/lib/ajuda-telas";
import { PAINEIS } from "@/lib/paineis";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface AcessoRecente {
  href: string;
  titulo: string;
}

const MAX_ITENS = 6;
const EVENTO = "ntcrm-ultimos-acessos-change";

const storageKey = (perfil: Perfil) => `ntcrm_ultimos_acessos_${perfil}`;

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENTO, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENTO, cb);
  };
}

function getRawSnapshot(perfil: Perfil): string {
  try {
    return localStorage.getItem(storageKey(perfil)) ?? "[]";
  } catch {
    return "[]";
  }
}

function getServerSnapshot(): string {
  return "[]";
}

function parseAcessos(raw: string): AcessoRecente[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is AcessoRecente =>
        typeof x === "object" && x !== null && typeof x.href === "string" && typeof x.titulo === "string",
    );
  } catch {
    return [];
  }
}

export function useUltimosAcessos(perfil: Perfil): {
  itens: AcessoRecente[];
  limpar: () => void;
} {
  const raw = useSyncExternalStore(
    subscribe,
    () => getRawSnapshot(perfil),
    getServerSnapshot,
  );
  const itens = useMemo(() => parseAcessos(raw), [raw]);

  function limpar() {
    try {
      localStorage.removeItem(storageKey(perfil));
    } catch {
      // ignora restrição de storage
    }
    window.dispatchEvent(new Event(EVENTO));
  }

  return { itens, limpar };
}

/**
 * Componente invisível colocado no AppShell para registrar automaticamente
 * as telas recentes visitadas pelo usuário em cada painel.
 */
export function RastreadorAcesso({ perfil }: { perfil: Perfil }) {
  const pathname = usePathname();
  const rotaBase = PAINEIS[perfil].rota;

  useEffect(() => {
    if (!pathname || pathname === rotaBase || !pathname.startsWith(rotaBase + "/")) return;
    const ajuda = obterAjudaDaRota(pathname);
    const titulo = ajuda.titulo || pathname.replace(`${rotaBase}/`, "");

    try {
      const atual = parseAcessos(localStorage.getItem(storageKey(perfil)) ?? "[]");
      const filtrado = atual.filter((item) => item.href !== pathname);
      const proximo: AcessoRecente[] = [{ href: pathname, titulo }, ...filtrado].slice(0, MAX_ITENS);
      localStorage.setItem(storageKey(perfil), JSON.stringify(proximo));
      window.dispatchEvent(new Event(EVENTO));
    } catch {
      // ignora restrição de storage
    }
  }, [pathname, perfil, rotaBase]);

  return null;
}

/**
 * Card "Últimos Acessos" exibido no início do painel para voltar rapidamente
 * às telas mais usadas, com botão de limpar histórico.
 */
export function CardUltimosAcessos({ perfil }: { perfil: Perfil }) {
  const { itens, limpar } = useUltimosAcessos(perfil);

  if (itens.length === 0) return null;

  return (
    <Card className="py-3.5">
      <CardHeader className="flex flex-row items-center justify-between px-4 pb-2 pt-0">
        <CardTitle className="flex items-center gap-1.5 text-sm font-medium">
          <Clock className="size-3.5 text-primary" />
          Últimos acessos
        </CardTitle>
        <button
          type="button"
          onClick={limpar}
          className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-destructive"
          title="Limpar histórico de últimos acessos"
        >
          <Trash2 className="size-3" />
          Limpar
        </button>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2 px-4 pb-0">
        {itens.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="inline-flex items-center gap-1.5 rounded-full border bg-muted/40 px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary"
          >
            {item.titulo}
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
