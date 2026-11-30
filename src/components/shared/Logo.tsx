import { cn } from "@/lib/utils";
import { NT_LOGO_PATH } from "./nt-logo-path";

/** Marca NT CRM: símbolo NT (o mesmo do site ntlabs.dev.br) + "CRM". */
export function Logo({ className, compacto = false }: { className?: string; compacto?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-bold tracking-tight", className)} aria-label="NT CRM">
      <svg viewBox="21 11 961 654" className="h-7 w-auto shrink-0 text-primary" aria-hidden="true">
        <path d={NT_LOGO_PATH} fill="currentColor" fillRule="evenodd" />
      </svg>
      {!compacto && (
        <span className="text-lg leading-none text-primary" aria-hidden="true">
          CRM
        </span>
      )}
    </span>
  );
}
