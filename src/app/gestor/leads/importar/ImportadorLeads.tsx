"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { importarLeadsCsvAction } from "./actions";

const MODELO_CSV =
  "\uFEFFNome;Telefone;E-mail;CPF;Origem;Renda;Cidade;UF\r\n" +
  "Maria Oliveira;79999887766;maria@exemplo.com;;Site;5500;Aracaju;SE\r\n" +
  "João Santos;79988776655;joao@exemplo.com;;Indicação;7200;Aracaju;SE\r\n";

export function ImportadorLeads({ empreendimentos }: { empreendimentos: { id: string; nome: string }[] }) {
  const [pendente, startTransition] = useTransition();
  const [csvTexto, setCsvTexto] = useState("");
  const [empreendimentoId, setEmpreendimentoId] = useState(empreendimentos[0]?.id ?? "");
  const [origemPadrao, setOrigemPadrao] = useState("Importação CSV");
  const [usarRoleta, setUsarRoleta] = useState(true);
  const [resultado, setResultado] = useState<{
    importados: number;
    pessoasReaproveitadas: number;
    erros: { linha: number; motivo: string }[];
  } | null>(null);

  function baixarModelo() {
    const blob = new Blob([MODELO_CSV], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "modelo-importacao-leads-ntcrm.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function lerArquivo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCsvTexto(text);
    toast.info(`Arquivo "${file.name}" carregado.`);
  }

  function importar(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      setResultado(null);
      const r = await importarLeadsCsvAction({
        csvTexto,
        empreendimentoId: empreendimentoId || null,
        origemPadrao,
        usarRoleta,
      });
      if (!r.ok) {
        toast.error(r.erro);
        return;
      }
      setResultado(r.data);
      toast.success(`${r.data.importados} lead(s) importado(s)!`);
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card className="lg:col-span-7">
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
          <div>
            <CardTitle className="text-base">Enviar planilha CSV</CardTitle>
            <CardDescription>
              Aceita arquivos separados por ponto e vírgula (`;`) ou vírgula (`,`). Colunas mínimas: `Nome` e `Telefone`.
            </CardDescription>
          </div>
          <Button type="button" size="sm" variant="outline" onClick={baixarModelo}>
            <Download className="size-3.5" /> Baixar modelo CSV
          </Button>
        </CardHeader>
        <CardContent>
          <form onSubmit={importar} className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="csv-file">Selecionar arquivo .csv</Label>
              <Input id="csv-file" type="file" accept=".csv,text/csv" onChange={lerArquivo} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="csv-text">Ou cole o conteúdo da planilha</Label>
              <textarea
                id="csv-text"
                rows={7}
                value={csvTexto}
                onChange={(e) => setCsvTexto(e.target.value)}
                placeholder={"Nome;Telefone;E-mail;Origem\nMaria Silva;79999887766;maria@email.com;Site"}
                className="w-full rounded-md border bg-background px-3 py-2 font-mono text-xs"
                required
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="imp-emp">Empreendimento padrão</Label>
                <select
                  id="imp-emp"
                  value={empreendimentoId}
                  onChange={(e) => setEmpreendimentoId(e.target.value)}
                  className="flex h-9 rounded-md border bg-background px-3 text-sm"
                >
                  <option value="">Sem empreendimento</option>
                  {empreendimentos.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.nome}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="imp-origem">Origem padrão (se vazia na planilha)</Label>
                <Input id="imp-origem" value={origemPadrao} onChange={(e) => setOrigemPadrao(e.target.value)} required />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={usarRoleta} onChange={(e) => setUsarRoleta(e.target.checked)} />
              Distribuir automaticamente pela roleta de leads
            </label>
            <Button type="submit" disabled={pendente || !csvTexto.trim()}>
              <Upload className="size-4" /> Importar leads
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="lg:col-span-5 h-fit">
        <CardHeader>
          <CardTitle className="text-base">Resultado da importação</CardTitle>
          <CardDescription>Pessoas com mesmo telefone, CPF ou e-mail são reaproveitadas automaticamente.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm">
          {!resultado ? (
            <p className="text-muted-foreground">Envie uma planilha para ver o resumo aqui.</p>
          ) : (
            <>
              <Alert>
                <AlertDescription>
                  <strong>{resultado.importados}</strong> lead(s) importado(s) ·{" "}
                  <strong>{resultado.pessoasReaproveitadas}</strong> cadastro(s) de pessoa reaproveitado(s).
                </AlertDescription>
              </Alert>
              {resultado.erros.length > 0 && (
                <div className="grid gap-1 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-xs">
                  <p className="font-semibold text-destructive">Linhas ignoradas ({resultado.erros.length}):</p>
                  {resultado.erros.slice(0, 15).map((err, i) => (
                    <p key={i}>
                      Linha {err.linha}: {err.motivo}
                    </p>
                  ))}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
