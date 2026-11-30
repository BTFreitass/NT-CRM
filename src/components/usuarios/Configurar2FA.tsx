"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Copy, ShieldCheck, ShieldOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { confirmar2faAction, desativar2faAction, iniciar2faAction } from "@/app/(auth)/actions";

export function Configurar2FA({ ativoInicial }: { ativoInicial: boolean }) {
  const [ativo, setAtivo] = useState(ativoInicial);
  const [pendente, startTransition] = useTransition();
  const [setup, setSetup] = useState<{ segredo: string; uri: string } | null>(null);
  const [codigo, setCodigo] = useState("");
  const [codigosBackup, setCodigosBackup] = useState<string[] | null>(null);
  const [senhaDesativar, setSenhaDesativar] = useState("");

  function iniciar() {
    startTransition(async () => {
      const r = await iniciar2faAction();
      if (!r.ok) {
        toast.error(r.erro);
        return;
      }
      setSetup(r.data);
      setCodigosBackup(null);
    });
  }

  function confirmar(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const r = await confirmar2faAction(codigo);
      if (!r.ok) {
        toast.error(r.erro);
        return;
      }
      setAtivo(true);
      setSetup(null);
      setCodigo("");
      setCodigosBackup(r.data.codigosBackup);
      toast.success("Autenticação em duas etapas ativada!");
    });
  }

  function desativar(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const r = await desativar2faAction(senhaDesativar);
      if (!r.ok) {
        toast.error(r.erro);
        return;
      }
      setAtivo(false);
      setSenhaDesativar("");
      setCodigosBackup(null);
      toast.success("2FA desativado.");
    });
  }

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          {ativo ? <ShieldCheck className="size-4 text-emerald-600" /> : <ShieldOff className="size-4 text-muted-foreground" />}
          <span>Status:</span>
          <Badge variant={ativo ? "default" : "secondary"}>{ativo ? "Ativo" : "Inativo"}</Badge>
        </div>
        {!ativo && !setup && (
          <Button size="sm" onClick={iniciar} disabled={pendente}>
            Ativar 2FA
          </Button>
        )}
      </div>

      {setup && (
        <div className="grid gap-3 rounded-md border p-4 text-sm">
          <p className="font-medium">1. Adicione a chave no seu app autenticador (Google Authenticator, Authy, 1Password):</p>
          <div className="flex flex-wrap items-center gap-2">
            <code className="rounded bg-muted px-2.5 py-1.5 font-mono text-xs tracking-wider">{setup.segredo}</code>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                navigator.clipboard.writeText(setup.segredo);
                toast.success("Chave secreta copiada!");
              }}
            >
              <Copy className="size-3.5" /> Copiar chave
            </Button>
          </div>
          <p className="text-xs text-muted-foreground break-all">URI otpauth: {setup.uri}</p>
          <form onSubmit={confirmar} className="grid gap-2 pt-2">
            <Label htmlFor="codigo-confirmar">2. Digite o código de 6 dígitos gerado pelo aplicativo:</Label>
            <div className="flex gap-2">
              <Input
                id="codigo-confirmar"
                inputMode="numeric"
                maxLength={6}
                placeholder="000000"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                required
              />
              <Button type="submit" disabled={pendente}>
                Confirmar
              </Button>
            </div>
          </form>
        </div>
      )}

      {codigosBackup && (
        <div className="grid gap-2 rounded-md border border-amber-500/40 bg-amber-500/5 p-4 text-sm">
          <p className="font-medium">Guarde seus códigos de recuperação (exibidos apenas uma vez):</p>
          <div className="grid grid-cols-2 gap-1.5 font-mono text-xs sm:grid-cols-4">
            {codigosBackup.map((c) => (
              <span key={c} className="rounded bg-background px-2 py-1 text-center border">
                {c}
              </span>
            ))}
          </div>
        </div>
      )}

      {ativo && (
        <form onSubmit={desativar} className="grid gap-2 border-t pt-3">
          <Label htmlFor="senha-2fa" className="text-xs text-muted-foreground">
            Para desativar o 2FA, confirme sua senha atual:
          </Label>
          <div className="flex gap-2">
            <Input
              id="senha-2fa"
              type="password"
              placeholder="Senha atual"
              value={senhaDesativar}
              onChange={(e) => setSenhaDesativar(e.target.value)}
              required
            />
            <Button type="submit" variant="destructive" size="sm" disabled={pendente}>
              Desativar 2FA
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
