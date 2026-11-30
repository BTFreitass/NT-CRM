"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Perfil } from "@/generated/prisma/enums";
import { informarNotaFiscalAction } from "@/app/actions/comissoes";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function FormNotaFiscal({ perfil, id, atual }: { perfil: Perfil; id: string; atual: string }) {
  const router = useRouter();
  const [nf, setNf] = useState(atual);
  const [pendente, startTransition] = useTransition();
  return (
    <Card>
      <CardContent className="flex flex-wrap items-end gap-2">
        <div className="grid gap-1.5">
          <Label htmlFor="nf">Número da nota fiscal</Label>
          <Input id="nf" className="w-64" value={nf} onChange={(e) => setNf(e.target.value)} placeholder="Ex.: 2231" />
        </div>
        <Button
          disabled={pendente || nf.trim().length < 2}
          onClick={() =>
            startTransition(async () => {
              const r = await informarNotaFiscalAction(perfil, id, nf);
              if (!r.ok) return void toast.error(r.erro);
              toast.success("Nota fiscal registrada.");
              router.refresh();
            })
          }
        >
          Informar nota fiscal
        </Button>
        <p className="w-full text-xs text-muted-foreground">Anexe o PDF da nota em Documentos, logo abaixo.</p>
      </CardContent>
    </Card>
  );
}
