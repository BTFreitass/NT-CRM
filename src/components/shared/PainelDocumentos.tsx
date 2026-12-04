"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Building2, Check, CircleAlert, Download, FileText, FileUp, Loader2, Trash2, User, X } from "lucide-react";
import { toast } from "sonner";
import type { Perfil } from "@/generated/prisma/enums";
import { avaliarDocumentoAction, enviarDocumentoAction, excluirDocumentoAction } from "@/app/actions/documentos";
import {
  DOCUMENTOS_PF,
  DOCUMENTOS_PJ,
  DOCUMENTOS_PROCESSO,
  inferirCategoriaDocumento,
  type CategoriaDocumento,
} from "@/modules/documentos/catalogo-pf-pj";
import { formatarDataHora } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type DocLinha = {
  id: string;
  tipo: string;
  categoriaPessoa?: string;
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
const CATEGORIA_ROTULO: Record<CategoriaDocumento, string> = {
  PF: "Pessoa Física",
  PJ: "Pessoa Jurídica",
  PROCESSO: "Processo / Imóvel",
};
const sel = "h-9 w-full rounded-md border border-input bg-background px-2 text-sm shadow-xs";
const kb = (b: number | null) => (b ? (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(b / 1024)} KB`) : "");

function categoriaDoDoc(d: DocLinha): CategoriaDocumento {
  if (d.categoriaPessoa === "PF" || d.categoriaPessoa === "PJ" || d.categoriaPessoa === "PROCESSO") {
    return d.categoriaPessoa;
  }
  return inferirCategoriaDocumento(d.tipo);
}

export function PainelDocumentos({
  perfil,
  entidade,
  entidadeId,
  documentos,
  checklist,
  tipos,
  podeAvaliar,
  usuarioId,
  categoriaInicial = "PF",
}: {
  perfil: Perfil;
  entidade: "Lead" | "PreCadastro" | "Reserva" | "Repasse" | "Comissao";
  entidadeId: string;
  documentos: DocLinha[];
  checklist: ItemChecklist[];
  tipos: string[];
  podeAvaliar: boolean;
  usuarioId: string;
  categoriaInicial?: CategoriaDocumento;
}) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [aba, setAba] = useState<CategoriaDocumento | "TODOS">(categoriaInicial);
  const [categoriaEnvio, setCategoriaEnvio] = useState<CategoriaDocumento>(categoriaInicial);
  const opcoesDaCategoria = (cat: CategoriaDocumento): string[] => {
    if (cat === "PF") return [...new Set([...DOCUMENTOS_PF, ...checklist.filter((c) => inferirCategoriaDocumento(c.tipo) === "PF").map((c) => c.tipo)])];
    if (cat === "PJ") return [...new Set([...DOCUMENTOS_PJ, ...checklist.filter((c) => inferirCategoriaDocumento(c.tipo) === "PJ").map((c) => c.tipo)])];
    return [...new Set([...DOCUMENTOS_PROCESSO, ...tipos.filter((t) => inferirCategoriaDocumento(t) === "PROCESSO")])];
  };
  const [tipo, setTipo] = useState(opcoesDaCategoria(categoriaInicial)[0] ?? tipos[0]);
  const [pendente, startTransition] = useTransition();

  function trocarAba(nova: CategoriaDocumento | "TODOS") {
    setAba(nova);
    if (nova !== "TODOS") {
      setCategoriaEnvio(nova);
      const lista = opcoesDaCategoria(nova);
      if (lista[0]) setTipo(lista[0]);
    }
  }

  function trocarCategoriaEnvio(nova: CategoriaDocumento) {
    setCategoriaEnvio(nova);
    const lista = opcoesDaCategoria(nova);
    if (lista[0]) setTipo(lista[0]);
  }

  const qtdPF = documentos.filter((d) => categoriaDoDoc(d) === "PF").length;
  const qtdPJ = documentos.filter((d) => categoriaDoDoc(d) === "PJ").length;
  const qtdProc = documentos.filter((d) => categoriaDoDoc(d) === "PROCESSO").length;
  const docsVisiveis = aba === "TODOS" ? documentos : documentos.filter((d) => categoriaDoDoc(d) === aba);

  function rodar(fn: () => Promise<{ ok: true } | { ok: false; erro: string }>, msg: string, depois?: () => void) {
    startTransition(async () => {
      const r = await fn();
      if (!r.ok) return void toast.error(r.erro);
      toast.success(msg);
      depois?.();
      router.refresh();
    });
  }

  const tiposSelect = opcoesDaCategoria(categoriaEnvio);

  return (
    <div className="grid gap-5">
      {/* Abas PF / PJ / Processo / Todos */}
      <div className="flex flex-wrap items-center gap-2 border-b pb-3">
        <button
          type="button"
          onClick={() => trocarAba("PF")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
            aba === "PF" ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:text-foreground",
          )}
        >
          <User className="size-3.5" /> Pessoa Física ({qtdPF})
        </button>
        <button
          type="button"
          onClick={() => trocarAba("PJ")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
            aba === "PJ" ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:text-foreground",
          )}
        >
          <Building2 className="size-3.5" /> Pessoa Jurídica ({qtdPJ})
        </button>
        <button
          type="button"
          onClick={() => trocarAba("PROCESSO")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
            aba === "PROCESSO" ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:text-foreground",
          )}
        >
          <FileText className="size-3.5" /> Processo / Imóvel ({qtdProc})
        </button>
        <button
          type="button"
          onClick={() => trocarAba("TODOS")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
            aba === "TODOS" ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:text-foreground",
          )}
        >
          Todos ({documentos.length})
        </button>
      </div>

      {checklist.length > 0 && (
        <div className="grid gap-2">
          <p className="text-sm font-medium">Checklist obrigatório da etapa</p>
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
        className="grid gap-3 rounded-lg border p-3 sm:grid-cols-[11rem_15rem_1fr_auto] sm:items-end"
        action={(fd) => rodar(() => enviarDocumentoAction(perfil, entidade, entidadeId, fd), "Documento enviado.", () => form.current?.reset())}
      >
        <div className="grid gap-1">
          <Label htmlFor="doc-cat" className="text-xs">
            Categoria (PF / PJ)
          </Label>
          <select
            id="doc-cat"
            name="categoriaPessoa"
            className={sel}
            value={categoriaEnvio}
            onChange={(e) => trocarCategoriaEnvio(e.target.value as CategoriaDocumento)}
          >
            <option value="PF">Pessoa Física (PF)</option>
            <option value="PJ">Pessoa Jurídica (PJ)</option>
            <option value="PROCESSO">Processo / Imóvel</option>
          </select>
        </div>
        <div className="grid gap-1">
          <Label htmlFor="doc-tipo" className="text-xs">
            Tipo do documento
          </Label>
          <select id="doc-tipo" name="tipo" className={sel} value={tipo} onChange={(e) => setTipo(e.target.value)}>
            {tiposSelect.map((t) => (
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

      {docsVisiveis.length === 0 ? (
        <p className="py-4 text-center text-sm text-muted-foreground">
          Nenhum documento enviado nesta categoria ({aba === "TODOS" ? "Todos" : CATEGORIA_ROTULO[aba]}).
        </p>
      ) : (
        <ul className="grid gap-2">
          {docsVisiveis.map((d) => {
            const cat = categoriaDoDoc(d);
            return (
              <li key={d.id} className="flex flex-wrap items-center gap-3 rounded-md border p-2.5 text-sm">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{d.tipo}</p>
                    <Badge variant="secondary" className="text-[10px]">
                      {cat === "PF" ? "PF" : cat === "PJ" ? "PJ" : "Processo"}
                    </Badge>
                  </div>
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
            );
          })}
        </ul>
      )}
    </div>
  );
}
