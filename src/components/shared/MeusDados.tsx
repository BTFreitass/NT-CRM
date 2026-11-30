import { notFound } from "next/navigation";
import type { Perfil } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { dadosDoUsuario } from "@/modules/auth/auth.service";
import { PAINEIS } from "@/lib/paineis";
import { formatarTelefone } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export async function MeusDados({ perfil }: { perfil: Perfil }) {
  const ctx = await exigirContexto(perfil);
  const u = await dadosDoUsuario(ctx.usuarioId);
  if (!u) notFound();
  const linhas: [string, string][] = [
    ["Nome", u.nome],
    ["E-mail", u.email],
    ["Telefone", formatarTelefone(u.telefone)],
    ["CRECI", u.creci ?? "—"],
    ["Empresa", u.empresa.nome],
    ["Imobiliária", u.imobiliaria?.nomeFantasia ?? "—"],
  ];
  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Meus dados</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3">
        {linhas.map(([k, v]) => (
          <div key={k} className="grid grid-cols-3 gap-2 text-sm">
            <span className="text-muted-foreground">{k}</span>
            <span className="col-span-2">{v}</span>
          </div>
        ))}
        <div className="grid grid-cols-3 gap-2 text-sm">
          <span className="text-muted-foreground">Perfis</span>
          <span className="col-span-2 flex flex-wrap gap-1">
            {u.perfis.map((p) => (
              <Badge key={p.perfil} variant="secondary">
                {PAINEIS[p.perfil].nome}
              </Badge>
            ))}
          </span>
        </div>
        <p className="pt-2 text-xs text-muted-foreground">
          Edição de dados, troca de senha e autenticação em duas etapas chegam nas próximas fases.
        </p>
      </CardContent>
    </Card>
  );
}
