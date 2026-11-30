import { Suspense } from "react";
import { AppShell } from "@/components/shared/AppShell";
import { ShellCarregando } from "@/components/shared/ShellCarregando";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ShellCarregando />}>
      <AppShell perfil="CORRESPONDENTE">{children}</AppShell>
    </Suspense>
  );
}
