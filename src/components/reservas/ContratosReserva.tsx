import type { Perfil } from "@/generated/prisma/enums";
import { Card, CardContent } from "@/components/ui/card";

/** Placeholder até a etapa de contratos (substituído em seguida). */
export function ContratosReserva(props: { perfil: Perfil; reservaId: string; empreendimentoId: string; contratos: { id: string; titulo: string; status: string; criadoEm: string }[]; base: string }) {
  return (
    <Card>
      <CardContent className="py-6 text-sm text-muted-foreground">{props.contratos.length} contrato(s).</CardContent>
    </Card>
  );
}
