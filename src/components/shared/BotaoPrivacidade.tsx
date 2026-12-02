"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "ntcrm_modo_privacidade";
const EVENTO = "ntcrm-privacidade-change";

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENTO, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENTO, cb);
  };
}

function getSnapshot(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function getServerSnapshot(): boolean {
  return false;
}

/**
 * Modo Privacidade (LGPD): 1 clique na barra superior para desfocar telefones,
 * e-mails, CPFs e links de contato durante reuniões presenciais ou compartilhamento de tela.
 * Passar o mouse sobre o dado desfocado revela temporariamente.
 */
export function BotaoPrivacidade() {
  const ativo = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    document.documentElement.classList.toggle("modo-privacidade", ativo);
  }, [ativo]);

  function alternar() {
    const proximo = !ativo;
    try {
      localStorage.setItem(STORAGE_KEY, proximo ? "1" : "0");
    } catch {
      // ignora restrição de storage
    }
    window.dispatchEvent(new Event(EVENTO));
    toast.info(
      proximo
        ? "Modo Privacidade (LGPD) ativado — dados sensíveis desfocados."
        : "Modo Privacidade desativado — dados visíveis normalmente.",
    );
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={ativo ? "Desativar modo privacidade" : "Ativar modo privacidade (LGPD)"}
      title={
        ativo
          ? "Modo Privacidade ativo (clique para mostrar telefones, e-mails e CPFs)"
          : "Modo Privacidade LGPD (clique para ocultar dados sensíveis em reuniões)"
      }
      onClick={alternar}
      className={
        ativo
          ? "bg-amber-500/15 text-amber-700 hover:bg-amber-500/25 dark:text-amber-400"
          : "text-muted-foreground hover:text-foreground"
      }
    >
      {ativo ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
    </Button>
  );
}
