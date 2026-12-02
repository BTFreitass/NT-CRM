"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import type { Perfil } from "@/generated/prisma/enums";
import { enviarMensagemAction, listarMensagensAction, type MensagemChat } from "@/app/actions/mensagens";
import { formatarDataHora } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

/** Chat do registro (corretor ↔ correspondente ↔ gestor). Atualiza a cada 15 s enquanto aberto. */
export function Chat({ perfil, entidade, id, usuarioId, iniciais }: { perfil: Perfil; entidade: "PreCadastro" | "Reserva" | "Repasse"; id: string; usuarioId: string; iniciais: MensagemChat[] }) {
  const [mensagens, setMensagens] = useState(iniciais);
  const [texto, setTexto] = useState("");
  const [pendente, startTransition] = useTransition();
  const fim = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setInterval(async () => {
      const r = await listarMensagensAction(perfil, entidade, id);
      if (r.ok) setMensagens(r.data);
    }, 15000);
    return () => clearInterval(t);
  }, [perfil, entidade, id]);

  useEffect(() => {
    fim.current?.scrollIntoView({ block: "nearest" });
  }, [mensagens.length]);

  function enviar() {
    const t = texto.trim();
    if (!t) return;
    startTransition(async () => {
      const r = await enviarMensagemAction(perfil, entidade, id, t);
      if (!r.ok) return void toast.error(r.erro);
      setTexto("");
      const l = await listarMensagensAction(perfil, entidade, id);
      if (l.ok) setMensagens(l.data);
    });
  }

  return (
    <div className="grid gap-3">
      <div className="grid max-h-[28rem] gap-2 overflow-y-auto rounded-lg border bg-muted/30 p-3" aria-live="polite">
        {mensagens.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">Nenhuma mensagem. Use o chat para pedir documentos e combinar o andamento.</p>}
        {mensagens.map((m) => {
          const minha = m.autorId === usuarioId;
          return (
            <div key={m.id} className={cn("max-w-[80%] rounded-lg px-3 py-2 text-sm shadow-xs", minha ? "ml-auto bg-primary text-primary-foreground" : "bg-card")}>
              <p className={cn("text-[11px]", minha ? "text-primary-foreground/80" : "text-muted-foreground")}>
                {minha ? "Você" : `${m.autor} · ${m.perfil}`} · {formatarDataHora(m.criadoEm)}
              </p>
              <p className="whitespace-pre-wrap">{m.texto}</p>
            </div>
          );
        })}
        <div ref={fim} />
      </div>
      <div className="flex gap-2">
        <Textarea
          rows={2}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              enviar();
            }
          }}
          placeholder="Escreva uma mensagem (Enter envia, Shift+Enter quebra linha)"
          aria-label="Mensagem"
        />
        <Button onClick={enviar} disabled={pendente || !texto.trim()} aria-label="Enviar mensagem" className="self-end">
          {pendente ? <Loader2 className="animate-spin" /> : <Send />}
        </Button>
      </div>
    </div>
  );
}
