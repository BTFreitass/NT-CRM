"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Search, X } from "lucide-react";
import { GRUPOS } from "@/modules/leads/leads.schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const sel = "h-9 rounded-md border border-input bg-background px-2 text-sm shadow-xs";

type Opcoes = {
  situacoes: { id: string; nome: string }[];
  empreendimentos: { id: string; nome: string }[];
  origens: string[];
  corretores: { id: string; nome: string }[];
};

/** Filtros da lista/kanban de leads, sincronizados com a URL. */
export function FiltrosLeads({ opcoes, mostrarCorretor, mostrarSituacao = true }: { opcoes: Opcoes; mostrarCorretor: boolean; mostrarSituacao?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");

  function aplicar(chave: string, valor: string) {
    const p = new URLSearchParams(params.toString());
    if (valor) p.set(chave, valor);
    else p.delete(chave);
    p.delete("pagina");
    router.push(`${pathname}?${p.toString()}`);
  }

  const temFiltro = ["q", "situacao", "empreendimento", "origem", "corretor", "grupo"].some((k) => params.get(k));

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
        <Input className="w-64 pl-8" placeholder="Nome, telefone, e-mail ou CPF" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar lead" />
      </form>
      {mostrarSituacao && (
        <select className={sel} value={params.get("grupo") ?? ""} onChange={(e) => aplicar("grupo", e.target.value)} aria-label="Grupo">
          <option value="">Todos os leads</option>
          {Object.entries(GRUPOS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      )}
      {mostrarSituacao && (
        <select className={sel} value={params.get("situacao") ?? ""} onChange={(e) => aplicar("situacao", e.target.value)} aria-label="Situação">
          <option value="">Todas as situações</option>
          {opcoes.situacoes.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nome}
            </option>
          ))}
        </select>
      )}
      <select className={sel} value={params.get("empreendimento") ?? ""} onChange={(e) => aplicar("empreendimento", e.target.value)} aria-label="Empreendimento">
        <option value="">Todos os empreendimentos</option>
        {opcoes.empreendimentos.map((s) => (
          <option key={s.id} value={s.id}>
            {s.nome}
          </option>
        ))}
      </select>
      <select className={sel} value={params.get("origem") ?? ""} onChange={(e) => aplicar("origem", e.target.value)} aria-label="Origem">
        <option value="">Todas as origens</option>
        {opcoes.origens.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      {mostrarCorretor && (
        <select className={sel} value={params.get("corretor") ?? ""} onChange={(e) => aplicar("corretor", e.target.value)} aria-label="Corretor">
          <option value="">Todos os corretores</option>
          {opcoes.corretores.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>
      )}
      {temFiltro && (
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
