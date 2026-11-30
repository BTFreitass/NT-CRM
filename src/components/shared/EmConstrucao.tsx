import { Construction } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function EmConstrucao({ titulo, fase, texto }: { titulo: string; fase: number; texto?: string }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
        <Construction className="size-10 text-muted-foreground" />
        <h1 className="text-xl font-semibold">{titulo}</h1>
        <p className="max-w-md text-sm text-muted-foreground">
          {texto ?? "Este painel está no roteiro do NT CRM."} Previsto para a <strong>Fase {fase}</strong>.
        </p>
      </CardContent>
    </Card>
  );
}
