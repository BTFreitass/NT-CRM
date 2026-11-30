import { Simulador } from "@/components/correspondente/Simulador";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Simulador de financiamento" };

export default function Page() {
  return (
    <Card className="max-w-4xl">
      <CardHeader>
        <CardTitle>Simulador de financiamento</CardTitle>
      </CardHeader>
      <CardContent>
        <Simulador />
      </CardContent>
    </Card>
  );
}
