"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { recuperarSenhaAction } from "../actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function RecuperarSenhaPage() {
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [pendente, startTransition] = useTransition();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recuperar senha</CardTitle>
        <CardDescription>Enviaremos um link para você criar uma nova senha.</CardDescription>
      </CardHeader>
      <CardContent>
        {enviado ? (
          <Alert>
            <AlertDescription>
              Se o e-mail estiver cadastrado, você receberá o link em instantes. O link vale por 1 hora.
            </AlertDescription>
          </Alert>
        ) : (
          <form
            className="grid gap-4"
            action={(fd) =>
              startTransition(async () => {
                const r = await recuperarSenhaAction({ email: fd.get("email") });
                if (r.ok) setEnviado(true);
                else setErro(r.erro);
              })
            }
          >
            {erro && <p className="text-sm text-destructive">{erro}</p>}
            <div className="grid gap-2">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" name="email" type="email" required autoFocus />
            </div>
            <Button type="submit" disabled={pendente}>
              Enviar link
            </Button>
          </form>
        )}
        <Link href="/login" className="mt-4 block text-center text-sm text-primary hover:underline">
          Voltar para o login
        </Link>
      </CardContent>
    </Card>
  );
}
