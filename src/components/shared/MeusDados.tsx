import { notFound } from "next/navigation";
import type { Perfil } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { dadosDoUsuario } from "@/modules/auth/auth.service";
import { PAINEIS } from "@/lib/paineis";
import { formatarTelefone } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FormTrocarSenha } from "@/components/usuarios/FormTrocarSenha";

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
    <div className="grid max-w-2xl gap-4">
    <Card>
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
          Para mudar nome, e-mail ou perfis, fale com o gestor. Autenticação em duas etapas chega na Fase 4.
        </p>
      </CardContent>
    </Card>
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Trocar senha</CardTitle>
      </CardHeader>
      <CardContent>
        <FormTrocarSenha perfil={perfil} />
      </CardContent>
    </Card>
    </div>
  );
}
