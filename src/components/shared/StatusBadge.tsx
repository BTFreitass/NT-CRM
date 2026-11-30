import { cn } from "@/lib/utils";

/** Badge com a cor da situação do workflow (texto legível em fundo claro/escuro). */
export function StatusBadge({ nome, cor, className }: { nome: string; cor: string; className?: string }) {
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium", className)}
      style={{ borderColor: `${cor}66`, background: `${cor}1a` }}
    >
      <span className="size-2 rounded-full" style={{ background: cor }} />
      {nome}
    </span>
  );
}
