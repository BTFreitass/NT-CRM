import { Logo } from "@/components/shared/Logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 px-4 py-10">
      <Logo className="mb-8 scale-125" />
      <div className="w-full max-w-sm">{children}</div>
      <p className="mt-10 text-xs text-muted-foreground">NT CRM · CRM imobiliário</p>
    </div>
  );
}
