"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const sel = "h-9 rounded-md border border-input bg-background px-2 text-sm shadow-xs";

/** Filtros genéricos (busca, situação, empreendimento) sincronizados com a URL. */
export function FiltroSimples({
  situacoes,
  empreendimentos,
  placeholder,
  extras,
}: {
  situacoes?: { id: string; nome: string }[];
  empreendimentos?: { id: string; nome: string }[];
  placeholder: string;
  extras?: { chave: string; rotulo: string; opcoes: { id: string; nome: string }[] }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const aplicar = (k: string, v: string) => {
    const p = new URLSearchParams(params.toString());
    if (v) p.set(k, v);
    else p.delete(k);
    p.delete("pagina");
    router.push(`${pathname}?${p.toString()}`);
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <form
        className="relative"
        onSubmit={(e) => {
          e.preventDefault();
          aplicar("q", q.trim());
        }}
      >
        <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
        <Input className="w-64 pl-8" placeholder={placeholder} value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar" />
      </form>
      {situacoes && (
        <select className={sel} value={params.get("situacao") ?? ""} onChange={(e) => aplicar("situacao", e.target.value)} aria-label="Situação">
          <option value="">Todas as situações</option>
          {situacoes.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nome}
            </option>
          ))}
        </select>
      )}
      {empreendimentos && empreendimentos.length > 1 && (
        <select className={sel} value={params.get("empreendimento") ?? ""} onChange={(e) => aplicar("empreendimento", e.target.value)} aria-label="Empreendimento">
          <option value="">Todos os empreendimentos</option>
          {empreendimentos.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nome}
            </option>
          ))}
        </select>
      )}
      {extras?.map((x) => (
        <select key={x.chave} className={sel} value={params.get(x.chave) ?? ""} onChange={(e) => aplicar(x.chave, e.target.value)} aria-label={x.rotulo}>
          <option value="">{x.rotulo}</option>
          {x.opcoes.map((o) => (
            <option key={o.id} value={o.id}>
              {o.nome}
            </option>
          ))}
        </select>
      ))}
      {[...params.keys()].some((k) => k !== "pagina") && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setQ("");
            router.push(pathname);
          }}
        >
          <X /> Limpar
        </Button>
      )}
    </div>
  );
}
