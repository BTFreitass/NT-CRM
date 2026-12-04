# NT CRM — Estado do projeto

Última atualização: **04/12/2026**

| | |
|---|---|
| **Fase atual** | Todas as 5 fases implementadas (Fase 5 pronta na branch `fase-5`) |
| **Site** | https://nt-crm-eight.vercel.app (atualiza sozinho a cada mudança aprovada no GitHub) |
| **Código** | https://github.com/BTFreitass/NT-CRM |

Progresso: **5 de 5 fases concluídas** ■■■■■

---

## ✅ Fases concluídas

### Fase 1 — Base comercial (concluída em 30/11/2026)
- Login, recuperação e troca de senha; usuário com mais de um perfil escolhe o painel
- 6 painéis com menus próprios e escopo de dados por perfil (cada um vê só o que é seu)
- Multi-empresa (SaaS): nenhum dado cruza empresas
- Cadastro de empreendimentos, etapas, blocos/quadras e unidades (em lote), bloqueio de unidade
- Espelho de vendas com filtros, totais e impressão
- Leads: lista com filtros, kanban, cadastro com busca de CEP e aviso de duplicidade, ficha completa
- Interações, tarefas e visitas, histórico de alterações, transferência, perda com motivo, score
- Agenda (dia/semana/mês), tela inicial com contadores e ranking, calculadora PRICE/SAC
- Workflow configurável (situações, cores, ordem, prazos, campos obrigatórios)
- Cadastro de usuários e imobiliárias, equipe da imobiliária, busca global, notificações, tema claro/escuro

### Fase 2 — Venda (concluída em 30/11/2026)
- Tabelas de preço (vigência, séries de pagamento, preço em lote, reajuste)
- Pré-cadastro / análise de crédito com documentos, parecer e kanban
- Reserva a partir da unidade (assistente, aprovação do gestor, parcelas, documentos);
  garantia de uma única reserva ativa por unidade
- Contratos por modelo (variáveis, impressão, assinatura)
- Funil de vendas (período, origem, corretor, VGV)
- Envio de documentos (Supabase Storage)

### Fase 3 — Crédito e comissão (concluída em 30/11/2026)
- Painel do Correspondente: fila de análise, taxa de aprovação, tempo médio, recursos a receber
- Chat dentro do pré-cadastro e do repasse, com notificações
- Repasse aberto automaticamente na venda, em lista, kanban e ficha (banco, contrato, valores,
  assinatura, registro, liberação)
- Simulador de financiamento PRICE/SAC (renda, FGTS, subsídio)
- Regras de comissão (geral, por empreendimento, imobiliária ou corretor — a mais específica vence)
- Comissões geradas na venda, nota fiscal, pagamento em lote, estorno
- Distrato (multa, devolução, estorno de comissões, libera a unidade) e cessão de direitos
- Cadastro de correspondentes bancários e seus bancos

### Fase 4 — PDV e automações (implementada em 30/11/2026)
- Painel PDV (`/pdv`, `/pdv/recepcao`, `/pdv/corretor-da-vez`) e acompanhamento no Gestor (`/gestor/plantao`): recepção rápida de visitantes, check-in/check-out de plantão, pausas e rotação automática do corretor da vez
- Filas e roleta de distribuição de leads (`/gestor/configuracoes/distribuicao`): regras por especificidade (empreendimento + origem > empreendimento > origem > geral) e rodízio justo
- Vencimento automático de leads e reservas (`/api/cron/vencimentos` agendado via `vercel.json` + execução manual pelo Gestor)
- Webhooks de entrada de leads (`/api/webhooks/leads/[token]` e `/gestor/configuracoes/webhooks`): compatível com site, portais e Meta Lead Ads, com deduplicação, roleta automática e logs
- Login em duas etapas (2FA TOTP RFC 6238) em `Meus dados` com códigos de recuperação e etapa de confirmação no `/login`
- Integrações plugáveis de WhatsApp (Meta Cloud / Evolution) e Assinatura Eletrônica (ZapSign / Clicksign / D4Sign) em `/gestor/configuracoes/integracoes` com modo simulação pronto para conectar credenciais reais

### Fase 5 — Pós-venda e IA (implementada em 30/11/2026)
- Portal do Cliente (`/cliente`, `/cliente/unidades`, `/cliente/financeiro`, `/cliente/obra`, `/cliente/chamados`): unidades adquiridas, contratos, documentos, boletos com 2ª via/linha digitável, cronograma detalhado da obra, abertura de chamados e resposta a pesquisas NPS
- Assistência técnica (`/gestor/pos-venda/assistencia`): gestão de chamados com protocolo, vistoria, prazo, laudo técnico e disparo automático de pesquisa ao concluir
- Pesquisas de satisfação (`/gestor/pos-venda/pesquisas`): cálculo de NPS (promotores, neutros, detratores, média) e envio por etapa (compra, entrega, assistência)
- Relatórios gerenciais e exportação CSV (`/gestor/relatorios` e `/api/relatorios/exportar`): visão consolidada (VGV, funil, comissões, repasses, boletos, assistência e NPS) e planilhas prontas para Excel
- Assistente de IA (`/gestor/ia`): qualificação inicial de leads (SDR IA) e leitura/extração de dados de documentos, compatível com Gemini API (`GEMINI_API_KEY`) ou modo local sem custo

---

## ⏳ Próximos passos (pós-roadmap)
Todas as 5 fases planejadas foram concluídas! Os próximos passos recomendados estão na seção abaixo (preparação para SaaS/produção).

---

## 💡 Preparação para SaaS e Expansão Comercial
1. ✅ **Área de planos e cobrança real** (`/gestor/configuracoes/plano` + integração **Asaas** `/api/webhooks/asaas`) — planos, limites, faturas PIX/boleto e controle de inadimplência
2. ✅ **Importação de dados** (`/gestor/leads/importar`) — upload/colagem de planilhas CSV com deduplicação e roleta
3. ✅ **Cadastro de nova empresa (onboarding)** (`/cadastro`) — criação self-service com trial de 14 dias, aceite LGPD, workflow e contrato padrão
4. ✅ **LGPD e jurídico** (`/termos` e `/privacidade`) — Termos de Uso, Política de Privacidade LGPD e registro de aceite no cadastro
5. ✅ **Painel Super-Admin** (`/super-admin`) — gestão global de empresas clientes, MRR, troca de planos e bloqueio/liberação
6. ✅ **Expansão comercial** — E-mail transacional (**Resend**), Templates WhatsApp 1 clique (`wa.me`), Proposta comercial PDF (`/proposta/[id]`), Central de Materiais & Comunicados (`/gestor/materiais`), e **Imóveis Avulsos / Revenda + Feed XML Portais** (`/api/portais/xml/[slug]`)
7. ⏳ **Piloto** — usar 2 a 3 meses na própria imobiliária antes de vender em escala

---

## ⚠️ Pendências e cuidados atuais
- **Senhas padrão:** quem entrar com a senha de demonstração é obrigado a trocá-la antes de usar o sistema.
  Mesmo assim, o gestor deve conferir que toda a equipe já trocou (a senha padrão era pública no repositório).
- **Seed fora do deploy (04/12/2026):** o deploy da Vercel só roda as migrations. O seed não apaga mais nada
  em banco existente; para completar padrões de workflow rode `npm run db:seed` manualmente.
- **Variáveis obrigatórias em produção:** `CRON_SECRET` (vencimentos automáticos), `ASAAS_WEBHOOK_TOKEN`
  (webhook de faturas) e, de preferência, `APP_URL` (links de e-mail).
- Backup dos dados: feito pelo painel do Supabase (Database → Backups).

---

## Como validar cada fase
Cada fase só é considerada concluída quando tem: migrations do banco, dados de demonstração
atualizados, testes automáticos passando (hoje: 175 testes de regras + 12 testes de fluxo no
navegador), build sem erros e publicação conferida no site.

Detalhes técnicos (arquitetura, modelo de dados, regras) em [`CLAUDE.md`](./CLAUDE.md);
como rodar localmente e usuários de demonstração em [`README.md`](./README.md).
