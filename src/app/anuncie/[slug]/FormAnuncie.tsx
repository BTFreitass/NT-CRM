"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Home } from "lucide-react";
import { enviarAnuncieAction } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function FormAnuncie({ slug, nomeEmpresa }: { slug: string; nomeEmpresa: string }) {
  const [finalidade, setFinalidade] = useState<"VENDA" | "LOCACAO" | "AMBOS">("VENDA");
  const [erro, setErro] = useState<string | null>(null);
  const [codigoCriado, setCodigoCriado] = useState<string | null>(null);
  const [pendente, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await enviarAnuncieAction(slug, fd);
      if (res.ok) {
        setCodigoCriado(res.codigo);
      } else {
        setErro(res.erro);
      }
    });
  }

  if (codigoCriado) {
    return (
      <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-6 text-center">
        <CheckCircle2 className="mx-auto size-10 text-emerald-600" />
        <h2 className="mt-3 text-lg font-bold">Imóvel enviado com sucesso!</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Protocolo <strong className="text-foreground">{codigoCriado}</strong>. A equipe da{" "}
          <strong className="text-foreground">{nomeEmpresa}</strong> recebeu sua captação e entrará em contato pelo WhatsApp
          para avaliação e publicação nos portais.
        </p>
        <Button className="mt-4" variant="outline" onClick={() => setCodigoCriado(null)}>
          Cadastrar outro imóvel
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-1 sm:col-span-2">
          <Label htmlFor="titulo">Título do imóvel *</Label>
          <Input id="titulo" name="titulo" required placeholder="Ex.: Apartamento 3 quartos com varanda gourmet" />
        </div>

        <div className="grid gap-1">
          <Label htmlFor="tipo">Tipo *</Label>
          <select id="tipo" name="tipo" className="h-9 rounded-md border bg-background px-3 text-sm">
            <option value="Apartamento">Apartamento</option>
            <option value="Casa">Casa</option>
            <option value="Casa em Condomínio">Casa em Condomínio</option>
            <option value="Cobertura">Cobertura</option>
            <option value="Terreno / Lote">Terreno / Lote</option>
            <option value="Sala Comercial">Sala Comercial</option>
          </select>
        </div>

        <div className="grid gap-1">
          <Label htmlFor="finalidade">Finalidade *</Label>
          <select
            id="finalidade"
            name="finalidade"
            value={finalidade}
            onChange={(e) => setFinalidade(e.target.value as "VENDA" | "LOCACAO" | "AMBOS")}
            className="h-9 rounded-md border bg-background px-3 text-sm"
          >
            <option value="VENDA">Venda</option>
            <option value="LOCACAO">Locação</option>
            <option value="AMBOS">Venda e Locação</option>
          </select>
        </div>

        {(finalidade === "VENDA" || finalidade === "AMBOS") && (
          <div className="grid gap-1">
            <Label htmlFor="valorVenda">Valor de venda desejado (R$) *</Label>
            <Input id="valorVenda" name="valorVenda" inputMode="decimal" required placeholder="Ex.: 450000" />
          </div>
        )}

        {(finalidade === "LOCACAO" || finalidade === "AMBOS") && (
          <div className="grid gap-1">
            <Label htmlFor="valorLocacao">Valor do aluguel mensal (R$) *</Label>
            <Input id="valorLocacao" name="valorLocacao" inputMode="decimal" required placeholder="Ex.: 2500" />
          </div>
        )}

        <div className="grid gap-1">
          <Label htmlFor="areaUtil">Área útil (m²)</Label>
          <Input id="areaUtil" name="areaUtil" inputMode="decimal" placeholder="Ex.: 78" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="grid gap-1">
          <Label htmlFor="quartos">Quartos</Label>
          <Input id="quartos" name="quartos" type="number" min={0} defaultValue={2} />
        </div>
        <div className="grid gap-1">
          <Label htmlFor="banheiros">Banheiros</Label>
          <Input id="banheiros" name="banheiros" type="number" min={1} defaultValue={2} />
        </div>
        <div className="grid gap-1">
          <Label htmlFor="vagas">Vagas</Label>
          <Input id="vagas" name="vagas" type="number" min={0} defaultValue={1} />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-6">
        <div className="grid gap-1 sm:col-span-2">
          <Label htmlFor="bairro">Bairro *</Label>
          <Input id="bairro" name="bairro" required placeholder="Ex.: Jardins" />
        </div>
        <div className="grid gap-1 sm:col-span-3">
          <Label htmlFor="cidade">Cidade *</Label>
          <Input id="cidade" name="cidade" required placeholder="Ex.: Aracaju" />
        </div>
        <div className="grid gap-1 sm:col-span-1">
          <Label htmlFor="uf">UF *</Label>
          <Input id="uf" name="uf" required maxLength={2} placeholder="SE" className="uppercase" />
        </div>
      </div>

      <div className="grid gap-1">
        <Label htmlFor="descricao">Detalhes adicionais</Label>
        <textarea
          id="descricao"
          name="descricao"
          rows={3}
          placeholder="Diferenciais, posição solar, condomínio, reforma recente..."
          className="w-full rounded-md border bg-background px-3 py-2 text-sm"
        />
      </div>

      <div className="grid gap-3 border-t pt-4 sm:grid-cols-2">
        <div className="grid gap-1">
          <Label htmlFor="proprietarioNome">Seu nome (proprietário) *</Label>
          <Input id="proprietarioNome" name="proprietarioNome" required placeholder="Nome completo" />
        </div>
        <div className="grid gap-1">
          <Label htmlFor="proprietarioTelefone">Seu WhatsApp *</Label>
          <Input id="proprietarioTelefone" name="proprietarioTelefone" required placeholder="(79) 99999-0000" />
        </div>
      </div>

      {erro && <p className="rounded-md bg-destructive/15 p-2.5 text-xs text-destructive">{erro}</p>}

      <Button type="submit" disabled={pendente} className="gap-2">
        <Home className="size-4" />
        {pendente ? "Enviando imóvel..." : "Enviar imóvel para avaliação"}
      </Button>
    </form>
  );
}
