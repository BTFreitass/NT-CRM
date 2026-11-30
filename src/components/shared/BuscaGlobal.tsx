"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Building2, Loader2, Search, User, Users } from "lucide-react";
import type { Perfil } from "@/generated/prisma/enums";
import { buscarAction } from "@/app/actions/shell";
import type { ResultadoBusca } from "@/modules/busca/busca.service";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

const ICONES = { Lead: Users, Pessoa: User, Empreendimento: Building2 };
const GRUPOS: ResultadoBusca["tipo"][] = ["Lead", "Pessoa", "Empreendimento"];
const TITULOS = { Lead: "Leads", Pessoa: "Pessoas", Empreendimento: "Empreendimentos" };

/** Busca inteligente global. Atalho: Alt+G (ou Ctrl/Cmd+K). */
export function BuscaGlobal({ perfil }: { perfil: Perfil }) {
  const [aberto, setAberto] = useState(false);
  const [termo, setTermo] = useState("");
  const [resultados, setResultados] = useState<ResultadoBusca[]>([]);
  const [carregando, startTransition] = useTransition();
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.altKey && e.key.toLowerCase() === "g") || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        setAberto((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (termo.trim().length < 2) return;
    const t = setTimeout(() => {
      startTransition(async () => {
        const r = await buscarAction(perfil, termo);
        setResultados(r.ok ? r.data : []);
      });
    }, 250);
    return () => clearTimeout(t);
  }, [termo, perfil]);

  const visiveis = termo.trim().length < 2 ? [] : resultados;

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="hidden w-56 justify-start text-muted-foreground md:flex"
        onClick={() => setAberto(true)}
      >
        <Search className="size-4" /> Buscar…
        <kbd className="ml-auto rounded border bg-muted px-1.5 font-mono text-[10px]">Alt+G</kbd>
      </Button>
      <Button variant="ghost" size="icon" className="md:hidden" aria-label="Buscar" onClick={() => setAberto(true)}>
        <Search />
      </Button>
      <CommandDialog open={aberto} onOpenChange={setAberto} title="Busca" description="Busque leads, pessoas e empreendimentos">
        <Command shouldFilter={false}>
          <CommandInput placeholder="Nome, telefone, e-mail, CPF ou empreendimento…" value={termo} onValueChange={setTermo} />
          <CommandList>
            {carregando && (
              <div className="flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" /> Buscando…
              </div>
            )}
            <CommandEmpty>{termo.trim().length < 2 ? "Digite pelo menos 2 caracteres." : "Nada encontrado."}</CommandEmpty>
            {GRUPOS.map((g) => {
              const itens = visiveis.filter((r) => r.tipo === g);
              if (!itens.length) return null;
              const Icone = ICONES[g];
              return (
                <CommandGroup key={g} heading={TITULOS[g]}>
                  {itens.map((r, i) => (
                    <CommandItem
                      key={`${r.href}-${i}`}
                      value={`${r.href}-${i}`}
                      onSelect={() => {
                        setAberto(false);
                        router.push(r.href);
                      }}
                    >
                      <Icone className="size-4" />
                      <span className="font-medium">{r.titulo}</span>
                      <span className="ml-2 truncate text-xs text-muted-foreground">{r.detalhe}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              );
            })}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
