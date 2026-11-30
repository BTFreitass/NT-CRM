"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, CircleAlert, Download, FileUp, Loader2, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import type { Perfil } from "@/generated/prisma/enums";
import { avaliarDocumentoAction, enviarDocumentoAction, excluirDocumentoAction } from "@/app/actions/documentos";
import { formatarDataHora } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type DocLinha = {
  id: string;
  tipo: string;
  nomeArquivo: string;
  status: "PENDENTE" | "OK" | "RECUSADO";
  motivoRecusa: string | null;
  enviadoPor: string;
  enviadoPorId: string;
  criadoEm: string;
  tamanho: number | null;
};
export type ItemChecklist = { tipo: string; exigidoEm: string; status: "FALTA" | "PENDENTE" | "OK" | "RECUSADO" };

const STATUS = {
  PENDENTE: { nome: "Em análise", cls: "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200" },
  OK: { nome: "Aprovado", cls: "bg-green-100 text-green-900 dark:bg-green-900/40 dark:text-green-200" },
  RECUSADO: { nome: "Recusado", cls: "bg-red-100 text-red-900 dark:bg-red-900/40 dark:text-red-200" },
  FALTA: { nome: "Falta enviar", cls: "bg-muted text-muted-foreground" },
};
const sel = "h-9 w-full rounded-md border border-input bg-background px-2 text-sm shadow-xs";
const kb = (b: number | null) => (b ? (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(b / 1024)} KB`) : "");

export function PainelDocumentos({
  perfil,
  entidade,
  entidadeId,
  documentos,
  checklist,
  tipos,
  podeAvaliar,
  usuarioId,
}: {
  perfil: Perfil;
  entidade: "Lead" | "PreCadastro" | "Reserva" | "Repasse" | "Comissao";
  entidadeId: string;
  documentos: DocLinha[];
  checklist: ItemChecklist[];
  tipos: string[];
  podeAvaliar: boolean;
  usuarioId: string;
}) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [tipo, setTipo] = useState(checklist.find((c) => c.status === "FALTA" || c.status === "RECUSADO")?.tipo ?? tipos[0]);
  const [pendente, startTransition] = useTransition();

  function rodar(fn: () => Promise<{ ok: true } | { ok: false; erro: string }>, msg: string, depois?: () => void) {
    startTransition(async () => {
      const r = await fn();
      if (!r.ok) return void toast.error(r.erro);
      toast.success(msg);
      depois?.();
      router.refresh();
    });
  }

  return (
    <div className="grid gap-5">
      {checklist.length > 0 && (
        <div className="grid gap-2">
          <p className="text-sm font-medium">Checklist de documentos</p>
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {checklist.map((c) => (
              <li key={c.tipo} className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
                {c.status === "OK" ? <Check className="size-4 text-green-600" /> : <CircleAlert className={cn("size-4", c.status === "FALTA" || c.status === "RECUSADO" ? "text-destructive" : "text-amber-500")} />}
                <span className="flex-1">
                  {c.tipo}
                  <span className="block text-xs text-muted-foreground">exigido em “{c.exigidoEm}”</span>
                </span>
                <span className={cn("rounded px-1.5 py-0.5 text-[11px]", STATUS[c.status].cls)}>{STATUS[c.status].nome}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <form
        ref={form}
        className="grid gap-3 rounded-lg border p-3 sm:grid-cols-[14rem_1fr_auto] sm:items-end"
        action={(fd) => rodar(() => enviarDocumentoAction(perfil, entidade, entidadeId, fd), "Documento enviado.", () => form.current?.reset())}
      >
        <div className="grid gap-1">
          <Label htmlFor="doc-tipo" className="text-xs">
            Tipo do documento
          </Label>
          <select id="doc-tipo" name="tipo" className={sel} value={tipo} onChange={(e) => setTipo(e.target.value)}>
            {[...new Set([...checklist.map((c) => c.tipo), ...tipos])].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <div className="grid gap-1">
          <Label htmlFor="doc-arquivo" className="text-xs">
            Arquivo (PDF, JPG, PNG ou WEBP, até 3,5 MB)
          </Label>
          <Input id="doc-arquivo" name="arquivo" type="file" accept=".pdf,image/*" required />
        </div>
        <Button type="submit" disabled={pendente}>
          {pendente ? <Loader2 className="animate-spin" /> : <FileUp />} Enviar
        </Button>
      </form>

      {documentos.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground">Nenhum documento enviado.</p>
      ) : (
        <ul className="grid gap-2">
          {documentos.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center gap-3 rounded-md border p-2.5 text-sm">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{d.tipo}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {d.nomeArquivo} {kb(d.tamanho) && `· ${kb(d.tamanho)}`} · {d.enviadoPor} · {formatarDataHora(d.criadoEm)}
                </p>
                {d.motivoRecusa && <p className="text-xs text-destructive">Recusado: {d.motivoRecusa}</p>}
              </div>
              <Badge className={STATUS[d.status].cls} variant="outline">
                {STATUS[d.status].nome}
              </Badge>
              <Button asChild variant="ghost" size="icon" aria-label={`Abrir ${d.tipo}`}>
                <a href={`/api/documentos/${d.id}?perfil=${perfil}`} target="_blank" rel="noreferrer">
                  <Download />
                </a>
              </Button>
              {podeAvaliar && d.status !== "OK" && (
                <Button variant="ghost" size="icon" aria-label={`Aprovar ${d.tipo}`} disabled={pendente} onClick={() => rodar(() => avaliarDocumentoAction(perfil, d.id, "OK"), "Documento aprovado.")}>
                  <Check className="text-green-600" />
                </Button>
              )}
              {podeAvaliar && d.status !== "RECUSADO" && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Recusar ${d.tipo}`}
                  disabled={pendente}
                  onClick={() => {
                    const motivo = prompt("Motivo da recusa:");
                    if (motivo) rodar(() => avaliarDocumentoAction(perfil, d.id, "RECUSADO", motivo), "Documento recusado.");
                  }}
                >
                  <X className="text-destructive" />
                </Button>
              )}
              {(d.enviadoPorId === usuarioId || perfil === "GESTOR") && (d.status !== "OK" || perfil === "GESTOR") && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Excluir ${d.tipo}`}
                  disabled={pendente}
                  onClick={() => confirm(`Excluir ${d.tipo}?`) && rodar(() => excluirDocumentoAction(perfil, d.id), "Documento excluído.")}
                >
                  <Trash2 />
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
