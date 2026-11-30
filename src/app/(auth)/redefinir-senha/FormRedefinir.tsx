"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { redefinirSenhaAction } from "../actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function FormRedefinir({ token }: { token: string }) {
  const [feito, setFeito] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [pendente, startTransition] = useTransition();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nova senha</CardTitle>
      </CardHeader>
      <CardContent>
        {feito ? (
          <Alert>
            <AlertDescription>
              Senha alterada.{" "}
              <Link href="/login" className="font-medium text-primary underline">
                Entrar
              </Link>
            </AlertDescription>
          </Alert>
        ) : (
          <form
            className="grid gap-4"
            action={(fd) =>
              startTransition(async () => {
                const r = await redefinirSenhaAction({ token, senha: fd.get("senha"), confirmacao: fd.get("confirmacao") });
                if (r.ok) setFeito(true);
                else setErro(r.erro);
              })
            }
          >
            {erro && <p className="text-sm text-destructive">{erro}</p>}
            <div className="grid gap-2">
              <Label htmlFor="senha">Nova senha</Label>
              <Input id="senha" name="senha" type="password" minLength={8} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="confirmacao">Confirme a senha</Label>
              <Input id="confirmacao" name="confirmacao" type="password" minLength={8} required />
            </div>
            <Button type="submit" disabled={pendente || !token}>
              Salvar senha
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
