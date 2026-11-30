"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { ExternalLink, MessageCircle } from "lucide-react";
import type { Perfil } from "@/generated/prisma/enums";
import { montarLinkWhatsApp, renderizarTemplateMensagem } from "@/modules/comercial/templates.regras";
import { registrarInteracaoAction } from "@/app/actions/leads";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function WhatsAppTemplates({
  perfil,
  leadId,
  telefone,
  variaveis,
  templates,
}: {
  perfil: Perfil;
  leadId: string;
  telefone: string | null;
  variaveis: { nome: string; empreendimento: string; corretor: string };
  templates: { id: string; titulo: string; texto: string }[];
}) {
  const [pendente, startTransition] = useTransition();
  const [selecionado, setSelecionado] = useState(templates[0]?.id ?? "");

  if (!telefone) return null;

  const tpl = templates.find((t) => t.id === selecionado) ?? templates[0];
  const mensagem = tpl ? renderizarTemplateMensagem(tpl.texto, variaveis) : "";

  function abrirWhatsApp() {
    if (!telefone || !mensagem) return;
    const url = montarLinkWhatsApp(telefone, mensagem);
    window.open(url, "_blank", "noopener,noreferrer");
    startTransition(async () => {
      const r = await registrarInteracaoAction(perfil, leadId, {
        tipo: "WHATSAPP",
        texto: `[Template: ${tpl.titulo}] ${mensagem}`,
      });
      if (r.ok) toast.success("WhatsApp aberto e interação registrada na timeline!");
    });
  }

  return (
    <Card className="border-emerald-500/30 bg-emerald-500/5">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
          <MessageCircle className="size-4" /> WhatsApp rápido (1 clique)
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-2.5">
        <div className="flex flex-wrap gap-1.5">
          {templates.map((t) => (
            <Button
              key={t.id}
              type="button"
              size="sm"
              variant={t.id === selecionado ? "default" : "outline"}
              className="h-7 text-xs"
              onClick={() => setSelecionado(t.id)}
            >
              {t.titulo}
            </Button>
          ))}
        </div>
        {mensagem && <p className="rounded border bg-background p-2.5 text-xs text-muted-foreground">{mensagem}</p>}
        <Button type="button" size="sm" disabled={pendente} onClick={abrirWhatsApp} className="w-fit bg-emerald-600 hover:bg-emerald-700 text-white">
          <ExternalLink className="size-3.5" /> Abrir no WhatsApp e registrar interação
        </Button>
      </CardContent>
    </Card>
  );
}
