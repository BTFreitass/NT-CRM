"use client";

import Link from "next/link";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Landmark } from "lucide-react";
import { toast } from "sonner";
import type { Perfil } from "@/generated/prisma/enums";
import { iniciarRepasseAction } from "@/app/actions/repasses";
import { formatarMoeda } from "@/lib/format";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Props = {
  perfil: Perfil;
  base: string;
  reservaId: string;
  vendida: boolean;
  repasse: { id: string; valorFinanciado: number; situacao: { nome: string; cor: string } } | null;
  comissoes: { id: string; beneficiario: "IMOBILIARIA" | "CORRETOR"; valor: number; situacao: { nome: string; cor: string } }[];
};

export function PosVenda({ perfil, base, reservaId, vendida, repasse, comissoes }: Props) {
  const router = useRouter();
  const [pendente, startTransition] = useTransition();
  if (!vendida && !repasse && !comissoes.length) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Pós-venda</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground">Repasse:</span>
          {repasse ? (
            <Link href={`${base}/repasses/${repasse.id}`} className="flex items-center gap-2 hover:underline">
              <StatusBadge nome={repasse.situacao.nome} cor={repasse.situacao.cor} /> {formatarMoeda(repasse.valorFinanciado)}
            </Link>
          ) : (perfil === "GESTOR" || perfil === "CORRESPONDENTE") && vendida ? (
            <Button
              size="sm"
              variant="outline"
              disabled={pendente}
              onClick={() =>
                startTransition(async () => {
                  const r = await iniciarRepasseAction(perfil, reservaId);
                  if (!r.ok) return void toast.error(r.erro);
                  toast.success("Repasse aberto.");
                  router.push(`${base}/repasses/${r.data}`);
                })
              }
            >
              <Landmark /> Iniciar repasse
            </Button>
          ) : (
            <span>não iniciado</span>
          )}
        </div>
        {comissoes.length > 0 && (
          <div className="grid gap-1">
            <span className="text-muted-foreground">Comissões:</span>
            {comissoes.map((c) => (
              <Link key={c.id} href={`${base}/comissoes/${c.id}`} className="flex items-center gap-2 hover:underline">
                {c.beneficiario === "IMOBILIARIA" ? "Imobiliária" : "Corretor"} · {formatarMoeda(c.valor)} <StatusBadge nome={c.situacao.nome} cor={c.situacao.cor} />
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
