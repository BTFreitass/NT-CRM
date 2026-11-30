"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const sel = "h-9 rounded-md border border-input bg-background px-2 text-sm shadow-xs";
const PERIODOS = [
  [30, "30 dias"],
  [90, "90 dias"],
  [180, "6 meses"],
  [365, "12 meses"],
] as const;

export function FiltrosFunil({ de, ate, empreendimentos, origens, corretores }: { de: string; ate: string; empreendimentos: { id: string; nome: string }[]; origens: string[]; corretores: { id: string; nome: string }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const aplicar = (mudancas: Record<string, string>) => {
    const p = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(mudancas)) {
      if (v) p.set(k, v);
      else p.delete(k);
    }
    router.push(`${pathname}?${p.toString()}`);
  };
  const hoje = new Date();
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex rounded-md border p-0.5">
        {PERIODOS.map(([dias, rotulo]) => (
          <Button key={dias} variant="ghost" size="sm" className="h-7" onClick={() => aplicar({ de: iso(new Date(hoje.getTime() - (dias - 1) * 86_400_000)), ate: iso(hoje) })}>
            {rotulo}
          </Button>
        ))}
      </div>
      <Input type="date" className="w-40" value={de} onChange={(e) => aplicar({ de: e.target.value })} aria-label="De" />
      <Input type="date" className="w-40" value={ate} onChange={(e) => aplicar({ ate: e.target.value })} aria-label="Até" />
      {empreendimentos.length > 1 && (
        <select className={sel} value={params.get("empreendimento") ?? ""} onChange={(e) => aplicar({ empreendimento: e.target.value })} aria-label="Empreendimento">
          <option value="">Todos os empreendimentos</option>
          {empreendimentos.map((x) => (
            <option key={x.id} value={x.id}>
              {x.nome}
            </option>
          ))}
        </select>
      )}
      <select className={sel} value={params.get("origem") ?? ""} onChange={(e) => aplicar({ origem: e.target.value })} aria-label="Origem">
        <option value="">Todas as origens</option>
        {origens.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      {corretores.length > 0 && (
        <select className={sel} value={params.get("corretor") ?? ""} onChange={(e) => aplicar({ corretor: e.target.value })} aria-label="Corretor">
          <option value="">Todos os corretores</option>
          {corretores.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
