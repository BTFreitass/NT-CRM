"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Copy, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { abrirChamadoClienteAction, responderPesquisaClienteAction } from "@/app/cliente/actions";

export function BotaoCopiarLinha({ linha }: { linha: string }) {
  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      onClick={() => {
        navigator.clipboard.writeText(linha);
        toast.success("Linha digitável copiada!");
      }}
    >
      <Copy className="size-3.5" /> Copiar código
    </Button>
  );
}

export function FormPesquisaCliente({ pesquisaId, etapa }: { pesquisaId: string; etapa: string }) {
  const [pendente, startTransition] = useTransition();
  const [nota, setNota] = useState<number>(10);
  const [comentario, setComentario] = useState("");

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const r = await responderPesquisaClienteAction({ pesquisaId, nota, comentario });
      if (!r.ok) {
        toast.error(r.erro);
        return;
      }
      toast.success("Obrigado pela sua avaliação!");
    });
  }

  return (
    <form onSubmit={enviar} className="grid gap-3 rounded-md border p-3">
      <p className="text-sm font-medium flex items-center gap-1.5">
        <Star className="size-4 text-amber-500" /> Pesquisa de satisfação · {etapa}
      </p>
      <div className="flex flex-wrap gap-1">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
          <Button
            key={n}
            type="button"
            size="sm"
            variant={nota === n ? "default" : "outline"}
            className="w-8 px-0"
            onClick={() => setNota(n)}
          >
            {n}
          </Button>
        ))}
      </div>
      <Input value={comentario} onChange={(e) => setComentario(e.target.value)} placeholder="Comentário opcional..." />
      <Button type="submit" size="sm" disabled={pendente} className="w-fit">
        Enviar avaliação
      </Button>
    </form>
  );
}

export function FormAbrirChamado({ unidades }: { unidades: { reservaId: string; label: string }[] }) {
  const [pendente, startTransition] = useTransition();
  const [reservaId, setReservaId] = useState(unidades[0]?.reservaId ?? "");
  const [categoria, setCategoria] = useState("Hidráulica");
  const [prioridade, setPrioridade] = useState("MEDIA");
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const r = await abrirChamadoClienteAction({ reservaId, categoria, prioridade, titulo, descricao });
      if (!r.ok) {
        toast.error(r.erro);
        return;
      }
      toast.success(`Chamado ${r.data.protocolo} aberto com sucesso!`);
      setTitulo("");
      setDescricao("");
    });
  }

  return (
    <form onSubmit={enviar} className="grid gap-3.5">
      <div className="grid gap-1.5">
        <Label htmlFor="ch-unid">Unidade</Label>
        <select
          id="ch-unid"
          value={reservaId}
          onChange={(e) => setReservaId(e.target.value)}
          className="flex h-9 w-full rounded-md border bg-background px-3 text-sm"
          required
        >
          {unidades.map((u) => (
            <option key={u.reservaId} value={u.reservaId}>
              {u.label}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor="ch-cat">Categoria</Label>
          <select
            id="ch-cat"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className="flex h-9 w-full rounded-md border bg-background px-3 text-sm"
          >
            {["Hidráulica", "Elétrica", "Acabamento", "Esquadrias", "Documentação", "Outros"].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="ch-prio">Prioridade</Label>
          <select
            id="ch-prio"
            value={prioridade}
            onChange={(e) => setPrioridade(e.target.value)}
            className="flex h-9 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="BAIXA">Baixa</option>
            <option value="MEDIA">Média</option>
            <option value="ALTA">Alta</option>
          </select>
        </div>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="ch-titulo">Título</Label>
        <Input id="ch-titulo" value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ex.: Ajuste na fechadura da varanda" required />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="ch-desc">Descrição detalhada</Label>
        <textarea
          id="ch-desc"
          rows={3}
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          placeholder="Descreva o ocorrido e melhor horário para vistoria..."
          className="w-full rounded-md border bg-background px-3 py-2 text-sm"
          required
        />
      </div>
      <Button type="submit" disabled={pendente || !reservaId}>
        Abrir chamado
      </Button>
    </form>
  );
}
