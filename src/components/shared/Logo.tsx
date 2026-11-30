import { cn } from "@/lib/utils";

/**
 * Marca NT CRM. PROVISÓRIO: monograma "NT" desenhado em SVG até chegar o arquivo
 * oficial da logo NT (colocar em public/brand/ e trocar o <svg> por <Image>).
 */
export function Logo({ className, compacto = false }: { className?: string; compacto?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold tracking-tight", className)}>
      <svg viewBox="0 0 40 40" className="size-8 shrink-0" aria-hidden="true">
        <rect width="40" height="40" rx="9" className="fill-primary" />
        <text
          x="20"
          y="26.5"
          textAnchor="middle"
          className="fill-primary-foreground"
          style={{ font: "700 17px var(--font-sans), system-ui, sans-serif", letterSpacing: "-0.5px" }}
        >
          NT
        </text>
      </svg>
      {!compacto && (
        <span className="text-lg leading-none">
          NT <span className="text-primary">CRM</span>
        </span>
      )}
    </span>
  );
}
