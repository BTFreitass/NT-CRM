import Link from "next/link";
import type { Metadata } from "next";
import { exigirContexto } from "@/lib/auth";
import { listarEmpreendimentos } from "@/modules/empreendimentos/empreendimentos.service";
import { listarImobiliarias } from "@/modules/imobiliarias/imobiliarias.service";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormEmpreendimento } from "./FormEmpreendimento";

export const metadata: Metadata = { title: "Empreendimentos" };

export default async function EmpreendimentosPage() {
  const ctx = await exigirContexto("GESTOR");
  const [emps, imobs] = await Promise.all([listarEmpreendimentos(ctx), listarImobiliarias(ctx)]);
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Empreendimentos</h1>
        <FormEmpreendimento imobiliarias={imobs.map((i) => ({ id: i.id, nome: i.nomeFantasia }))} />
      </div>
      {emps.length === 0 && <p className="text-sm text-muted-foreground">Nenhum empreendimento cadastrado ainda.</p>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {emps.map((e) => (
          <Card key={e.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2">
                {e.nome}
                {!e.ativo && <Badge variant="secondary">Inativo</Badge>}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {e.cidade}/{e.uf} · {e.statusObra} · obra {e.percentualObra}%
              </p>
            </CardHeader>
            <CardContent className="grid gap-3">
              <div className="grid grid-cols-3 gap-2 text-center text-sm">
                <div>
                  <p className="text-xl font-semibold">{e.totais.unidades}</p>
                  <p className="text-xs text-muted-foreground">unidades</p>
                </div>
                <div>
                  <p className="text-xl font-semibold text-green-600">{e.totais.DISPONIVEL}</p>
                  <p className="text-xs text-muted-foreground">disponíveis</p>
                </div>
                <div>
                  <p className="text-xl font-semibold text-red-600">{e.totais.VENDIDA}</p>
                  <p className="text-xs text-muted-foreground">vendidas</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button asChild size="sm" className="flex-1">
                  <Link href={`/gestor/empreendimentos/${e.id}`}>Gerenciar</Link>
                </Button>
                <Button asChild size="sm" variant="outline" className="flex-1">
                  <Link href={`/gestor/disponibilidade?empreendimento=${e.id}`}>Espelho</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
