"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { sairAction } from "@/app/actions/shell";
import { trocarSenhaObrigatoriaAction } from "../actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function FormTrocarSenhaObrigatoria({ nome }: { nome: string }) {
  const router = useRouter();
  const [erro, setErro] = useState<string | null>(null);
  const [pendente, startTransition] = useTransition();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Olá, {nome}. Crie uma nova senha</CardTitle>
        <CardDescription>
          Por segurança, você precisa trocar a senha antes de continuar (primeiro acesso, senha padrão ou senha definida pelo
          gestor).
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="grid gap-3"
          // onSubmit (e não action) para o React não limpar os campos quando der erro
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            startTransition(async () => {
              setErro(null);
              const r = await trocarSenhaObrigatoriaAction({
                atual: fd.get("atual"),
                nova: fd.get("nova"),
                confirmacao: fd.get("confirmacao"),
              });
              if (!r.ok) return setErro(r.erro);
              router.replace(r.data.destino);
              router.refresh();
            });
          }}
        >
          {erro && (
            <Alert variant="destructive">
              <AlertDescription>{erro}</AlertDescription>
            </Alert>
          )}
          <div className="grid gap-1.5">
            <Label htmlFor="ts-atual">Senha atual</Label>
            <Input id="ts-atual" name="atual" type="password" autoComplete="current-password" required />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="ts-nova">Nova senha</Label>
            <Input id="ts-nova" name="nova" type="password" autoComplete="new-password" minLength={8} required />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="ts-conf">Confirme a nova senha</Label>
            <Input id="ts-conf" name="confirmacao" type="password" autoComplete="new-password" minLength={8} required />
          </div>
          <Button type="submit" disabled={pendente}>
            {pendente ? "Salvando…" : "Salvar e continuar"}
          </Button>
        </form>
        <form action={sairAction} className="mt-3">
          <Button type="submit" variant="ghost" size="sm" className="w-full">
            Sair
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
