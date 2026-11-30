import Link from "next/link";
import type { Perfil } from "@/generated/prisma/enums";
import { exigirContexto } from "@/lib/auth";
import { formatarDataHora } from "@/lib/format";
import { listarModelos } from "@/modules/contratos/contratos.service";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { GerarContrato } from "@/components/contratos/GerarContrato";

export const STATUS_CONTRATO = { RASCUNHO: "Rascunho", ENVIADO: "Enviado ao cliente", ASSINADO: "Assinado", CANCELADO: "Cancelado" } as const;

export async function ContratosReserva({
  perfil,
  reservaId,
  empreendimentoId,
  contratos,
  base,
}: {
  perfil: Perfil;
  reservaId: string;
  empreendimentoId: string;
  contratos: { id: string; titulo: string; status: keyof typeof STATUS_CONTRATO; criadoEm: string }[];
  base: string;
}) {
  const ctx = await exigirContexto(perfil);
  const modelos = await listarModelos(ctx, empreendimentoId);
  return (
    <Card>
      <CardContent className="grid gap-4">
        <GerarContrato perfil={perfil} reservaId={reservaId} base={base} modelos={modelos.filter((m) => m.ativo).map((m) => ({ id: m.id, nome: m.nome }))} />
        {contratos.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum contrato gerado.</p>
        ) : (
          <ul className="grid gap-2">
            {contratos.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 rounded-md border p-2.5 text-sm">
                <Link href={`${base}/contratos/${c.id}`} className="font-medium hover:underline">
                  {c.titulo}
                </Link>
                <span className="flex items-center gap-2 text-xs text-muted-foreground">
                  {formatarDataHora(c.criadoEm)}
                  <Badge variant={c.status === "ASSINADO" ? "default" : "outline"}>{STATUS_CONTRATO[c.status]}</Badge>
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
