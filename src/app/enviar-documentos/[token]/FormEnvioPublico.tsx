"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Building2, CheckCircle2, FileUp, ShieldCheck, User } from "lucide-react";
import { toast } from "sonner";
import { enviarDocumentoPublicoAction } from "./actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export function FormEnvioPublico({
  token,
  checklistPF,
  checklistPJ,
  tipoInicial = "PF",
  enviados,
}: {
  token: string;
  checklistPF: readonly string[];
  checklistPJ: readonly string[];
  tipoInicial?: "PF" | "PJ";
  enviados: Array<{ id: string; tipo: string; categoriaPessoa?: string; nomeArquivo: string; status: string }>;
}) {
  const router = useRouter();
  const [aba, setAba] = useState<"PF" | "PJ">(tipoInicial);
  const checklistAtual = aba === "PF" ? checklistPF : checklistPJ;
  const [tipo, setTipo] = useState(checklistAtual[0] ?? "Documento");
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [pendente, startTransition] = useTransition();

  function trocarAba(nova: "PF" | "PJ") {
    setAba(nova);
    const lista = nova === "PF" ? checklistPF : checklistPJ;
    if (lista[0]) setTipo(lista[0]);
  }

  const tiposEnviados = new Set(enviados.map((e) => e.tipo));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!arquivo) return void toast.error("Selecione um arquivo (PDF ou imagem).");
    if (arquivo.size > 200_000) {
      return void toast.error("Arquivo muito grande para envio rápido (máximo 200 KB — tire uma foto compacta ou PDF leve).");
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result ?? "");
      startTransition(async () => {
        const res = await enviarDocumentoPublicoAction(token, {
          tipo,
          categoriaPessoa: aba,
          nomeArquivo: arquivo.name,
          url: dataUrl,
          mimeType: arquivo.type,
          tamanho: arquivo.size,
        });
        if (!res.ok) return void toast.error(res.erro);
        toast.success(`Documento (${aba}) enviado com sucesso!`);
        setArquivo(null);
        router.refresh();
      });
    };
    reader.readAsDataURL(arquivo);
  }

  return (
    <div className="grid gap-6">
      {/* Seletor Pessoa Física / Pessoa Jurídica */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => trocarAba("PF")}
          className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
            aba === "PF" ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:text-foreground"
          }`}
        >
          <User className="size-3.5" /> Pessoa Física (PF)
        </button>
        <button
          type="button"
          onClick={() => trocarAba("PJ")}
          className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
            aba === "PJ" ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:text-foreground"
          }`}
        >
          <Building2 className="size-3.5" /> Pessoa Jurídica (PJ)
        </button>
      </div>

      {/* Checklist visual */}
      <div className="grid gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Checklist {aba === "PF" ? "Pessoa Física (PF)" : "Pessoa Jurídica (PJ)"} ({checklistAtual.filter((i) => tiposEnviados.has(i)).length}/{checklistAtual.length} enviados)
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {checklistAtual.map((item) => {
            const ok = tiposEnviados.has(item);
            return (
              <div
                key={item}
                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs ${
                  ok ? "border-emerald-500/40 bg-emerald-500/10" : "bg-background"
                }`}
              >
                <span className="flex items-center gap-2 font-medium">
                  <CheckCircle2 className={`size-4 shrink-0 ${ok ? "text-emerald-600" : "text-muted-foreground/40"}`} />
                  {item}
                </span>
                <Badge variant={ok ? "default" : "outline"} className={ok ? "bg-emerald-600 text-[10px]" : "text-[10px]"}>
                  {ok ? "Enviado" : "Pendente"}
                </Badge>
              </div>
            );
          })}
        </div>
      </div>

      {/* Formulário de envio */}
      <form onSubmit={handleSubmit} className="grid gap-3 rounded-xl border bg-muted/20 p-4">
        <div className="grid gap-1">
          <Label className="text-xs">Qual documento ({aba}) você está enviando? *</Label>
          <select
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
            className="h-9 rounded-md border bg-background px-3 text-sm"
          >
            {checklistAtual.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            <option value="Outro documento">Outro documento</option>
          </select>
        </div>

        <div className="grid gap-1">
          <Label className="text-xs">Arquivo (foto ou PDF) *</Label>
          <input
            type="file"
            accept="image/*,.pdf"
            onChange={(e) => setArquivo(e.target.files?.[0] ?? null)}
            className="rounded-md border bg-background p-2 text-xs"
            required
          />
        </div>

        <Button type="submit" disabled={pendente} className="w-fit gap-2">
          <FileUp className="size-4" />
          {pendente ? "Enviando…" : `Enviar documento (${aba})`}
        </Button>
      </form>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="size-4 shrink-0 text-emerald-600" />
        Seus documentos são enviados com segurança direto para a análise de crédito e protegidos pela LGPD.
      </p>
    </div>
  );
}
