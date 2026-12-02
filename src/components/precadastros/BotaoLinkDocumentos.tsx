"use client";

import { useTransition } from "react";
import { Link2 } from "lucide-react";
import { toast } from "sonner";
import type { Perfil } from "@/generated/prisma/enums";
import { gerarLinkDocumentosAction } from "@/app/actions/documentos";
import { Button } from "@/components/ui/button";

export function BotaoLinkDocumentos({ perfil, preCadastroId }: { perfil: Perfil; preCadastroId: string }) {
  const [pendente, startTransition] = useTransition();

  function copiar() {
    startTransition(async () => {
      const res = await gerarLinkDocumentosAction(perfil, preCadastroId);
      if (!res.ok) return void toast.error(res.erro);
      const url = `${window.location.origin}/enviar-documentos/${res.token}`;
      await navigator.clipboard.writeText(url);
      toast.success("Link de envio de documentos copiado! Mande no WhatsApp do cliente.");
    });
  }

  return (
    <Button type="button" size="sm" variant="outline" disabled={pendente} onClick={copiar} className="gap-1.5 text-xs">
      <Link2 className="size-3.5 text-primary" />
      {pendente ? "Gerando…" : "Link p/ cliente enviar documentos"}
    </Button>
  );
}
