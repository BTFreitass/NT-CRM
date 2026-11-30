import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/shared/Logo";

export const metadata: Metadata = { title: "Termos de Uso · NT CRM" };

export default function TermosPage() {
  return (
    <div className="min-h-screen bg-muted/30 py-10 px-4">
      <article className="mx-auto max-w-3xl rounded-xl border bg-background p-8 shadow-sm space-y-5 text-sm leading-relaxed">
        <div className="flex items-center justify-between border-b pb-4">
          <Logo />
          <Link href="/cadastro" className="text-xs text-primary hover:underline">
            Voltar ao cadastro
          </Link>
        </div>
        <h1 className="text-2xl font-bold">Termos de Uso — NT CRM (Versão 2026.1)</h1>
        <p className="text-muted-foreground">Última atualização: 30/11/2026</p>

        <section className="space-y-2">
          <h2 className="text-base font-semibold">1. Objeto</h2>
          <p>
            Estes Termos regulam o licenciamento de uso do software como serviço (SaaS) <strong>NT CRM</strong>, destinado à gestão
            comercial, crédito imobiliário, reservas, repasses, comissões e pós-venda para imobiliárias, incorporadoras e correspondentes.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold">2. Conta, Isolamento e Segurança</h2>
          <p>
            Cada empresa contratante opera em ambiente lógico isolado (multi-tenant). A contratante é responsável pela guarda das
            credenciais dos seus usuários, definição de perfis de acesso e ativação da autenticação em duas etapas (2FA).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold">3. Planos, Trial e Cobrança</h2>
          <p>
            Novas contas dispõem de período de avaliação gratuita de 14 dias. Após a contratação de plano pago, a cobrança é mensal e
            recorrente; atrasos superiores a 7 dias podem restringir o acesso até a regularização da fatura.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold">4. Propriedade dos Dados</h2>
          <p>
            Todos os leads, contratos, clientes e documentos inseridos pertencem integralmente à empresa contratante, que pode exportar
            sua base em formato CSV a qualquer momento pelo módulo de Relatórios.
          </p>
        </section>
      </article>
    </div>
  );
}
