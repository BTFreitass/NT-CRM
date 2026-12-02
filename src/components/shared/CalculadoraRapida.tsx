"use client";

import { useState } from "react";
import { Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Simulador } from "@/components/correspondente/Simulador";

/**
 * Botão global na barra superior que abre a calculadora financeira rápida
 * (PRICE / SAC + faixas MCMV + FGTS + envio WhatsApp) de qualquer tela do sistema.
 */
export function CalculadoraRapida() {
  const [aberto, setAberto] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Calculadora financeira rápida"
        title="Calculadora financeira rápida (PRICE/SAC, MCMV e FGTS)"
        onClick={() => setAberto(true)}
        className="text-muted-foreground hover:text-foreground"
      >
        <Calculator className="size-4" />
      </Button>

      <Dialog open={aberto} onOpenChange={setAberto}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calculator className="size-4 text-primary" />
              Calculadora Financeira Rápida
            </DialogTitle>
            <DialogDescription>
              Simule parcelas (PRICE/SAC), enquadramento MCMV, FGTS e envie o resumo direto para o WhatsApp sem sair desta tela.
            </DialogDescription>
          </DialogHeader>
          <Simulador />
        </DialogContent>
      </Dialog>
    </>
  );
}
