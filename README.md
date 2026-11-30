# NT CRM

CRM imobiliário com 6 painéis sobre uma única base: **Gestor, Imobiliária, Corretor,
Correspondente, Ponto de Venda e Portal do Cliente**. Multi-empresa (SaaS) desde o início.
Contexto completo, regras de arquitetura e roadmap em [`CLAUDE.md`](./CLAUDE.md).

- Produção: https://nt-crm-eight.vercel.app (deploy automático a cada merge no `main`)
- Stack: Next.js 16 · TypeScript · Tailwind + shadcn/ui · Prisma 7 + PostgreSQL · Auth.js v5 · Vitest · Playwright

## O que existe (Fase 1)

| Módulo | Onde |
|---|---|
| Login, recuperar senha, escolher painel, trocar senha | `/login`, `/escolher-painel`, `…/meus-dados` |
| Workflow configurável (situações, cores, ordem, prazos, campos obrigatórios) | Gestor → Configurações → Workflow |
| Empreendimentos, etapas, blocos/quadras, unidades em lote, bloqueio | Gestor → Cadastros → Empreendimentos |
| Espelho de vendas com filtros, totais e impressão | Disponibilidade (todos os painéis) |
| Leads: lista com filtros, kanban, cadastro (ViaCEP, deduplicação), ficha | Leads (Gestor, Imobiliária, Corretor) |
| Interações, tarefas/visitas, histórico, transferência, perda com motivo, score | Ficha do lead |
| Agenda dia/semana/mês | Agenda |
| Início com contadores, ranking de corretores, calculadora PRICE/SAC | Início |
| Usuários e imobiliárias / equipe da imobiliária | Gestor → Cadastros, Imobiliária → Equipe |
| Busca global (Alt+G), notificações, tema claro/escuro | Barra superior |

## Rodar localmente

Requisitos: Node.js 22+, PostgreSQL 14+.

```bash
npm install
cp .env.example .env          # preencha DATABASE_URL, DATABASE_URL_TEST e AUTH_SECRET
npx prisma migrate deploy
npm run db:seed               # cria os dados de demonstração (só se o banco estiver vazio)
npm run dev                   # http://localhost:3000
```

`npm run db:seed:recriar` apaga tudo e recria os dados de demonstração (bloqueado em produção).

## Usuários de demonstração

Senha de todos: `ntcrm123` — **troque antes de usar com dados reais.**

| E-mail | Perfil |
|---|---|
| gestor@ntcrm.com.br | Gestor + Corretor (escolhe o painel) |
| imobiliaria@ntcrm.com.br | Imobiliária (NT Imóveis) |
| corretor1@ntcrm.com.br, corretor2@ntcrm.com.br | Corretor |
| pdv@ntcrm.com.br | Ponto de Venda |
| correspondente@ntcrm.com.br | Correspondente |
| gestor@exemplo.com.br | Gestor de outra empresa (prova o isolamento) |

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` / `build` / `start` | Desenvolvimento, build e servidor de produção |
| `npm run lint` / `typecheck` | ESLint e TypeScript |
| `npm test` | Vitest (regras de negócio e escopo, contra o banco `DATABASE_URL_TEST`) |
| `npm run test:e2e` | Playwright (requer `npm run build` e banco com seed) |
| `npm run db:migrate` / `db:deploy` / `db:seed` | Migrations (dev / produção) e seed |

## Deploy (Vercel + Supabase)

O projeto `nt-crm` na Vercel usa a integração Supabase (região São Paulo). O script
`vercel-build` aplica as migrations, roda o seed só se o banco estiver vazio e faz o build.
O banco é lido de `DATABASE_URL` ou das variáveis da integração (`POSTGRES_URL`,
`POSTGRES_URL_NON_POOLING`); a chave de sessão vem de `AUTH_SECRET` ou é derivada do
segredo do Supabase.
