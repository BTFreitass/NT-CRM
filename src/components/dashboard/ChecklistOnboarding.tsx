"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { CheckCircle2, Circle, Rocket, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface PassoOnboarding {
  id: string;
  titulo: string;
  href: string;
  concluido: boolean;
}

const KEY = "ntcrm_onboarding_oculto";
const EVT = "ntcrm-onboarding-change";

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVT, cb);
  };
}

export function ChecklistOnboarding({ passos }: { passos: PassoOnboarding[] }) {
  const oculto = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(KEY) === "1";
      } catch {
        return false;
      }
    },
    () => false,
  );

  const feitos = passos.filter((p) => p.concluido).length;
  const pct = Math.round((feitos / Math.max(1, passos.length)) * 100);

  if (oculto || feitos === passos.length) return null;

  function ocultar() {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      // ignora
    }
    window.dispatchEvent(new Event(EVT));
  }

  return (
    <Card className="border-primary/30 bg-primary/[0.03]">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Rocket className="size-4 text-primary" />
          Primeiros passos do NT CRM · {feitos}/{passos.length} ({pct}%)
        </CardTitle>
        <button
          type="button"
          onClick={ocultar}
          className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          title="Ocultar guia de onboarding"
          aria-label="Ocultar onboarding"
        >
          <X className="size-4" />
        </button>
      </CardHeader>
      <CardContent className="grid gap-3">
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {passos.map((p) => (
            <Link
              key={p.id}
              href={p.href}
              className="flex items-center gap-2 rounded-lg border bg-background px-3 py-2 text-xs font-medium transition-colors hover:border-primary"
            >
              {p.concluido ? (
                <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
              ) : (
                <Circle className="size-4 shrink-0 text-muted-foreground" />
              )}
              <span className={p.concluido ? "text-muted-foreground line-through" : "text-foreground"}>{p.titulo}</span>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
