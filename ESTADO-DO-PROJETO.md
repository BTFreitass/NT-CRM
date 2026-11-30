# NT CRM — Estado do projeto

Última atualização: **30/11/2026**

| | |
|---|---|
| **Fase atual** | Fase 3 concluída, publicada e testada |
| **Próxima fase** | **Fase 4 — PDV e automações** |
| **Depois** | Fase 5 — Pós-venda e IA |
| **Site** | https://nt-crm-eight.vercel.app (atualiza sozinho a cada mudança aprovada no GitHub) |
| **Código** | https://github.com/BTFreitass/NT-CRM |

Progresso: **3 de 5 fases concluídas** ■■■□□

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

---

## ⏳ Fases a fazer

### Fase 4 — PDV e automações (PRÓXIMA)
| Item | Precisa de decisão/serviço externo? |
|---|---|
| Painel PDV (recepção do estande): cadastro rápido de visitante | Não |
| Corretor da vez e check-in de plantão | Não |
| Filas e roleta de distribuição de leads | Não |
| Vencimento automático de leads/reservas (tarefa agendada) | Não |
| Integração com WhatsApp | **Sim** — conta na API oficial do WhatsApp Business (Meta) ou parceiro; custo por conversa |
| Assinatura eletrônica de contratos | **Sim** — escolher ZapSign, Clicksign ou D4Sign; custo por documento |
| Webhooks (receber leads de portais, site, Facebook/Instagram) | Parcial — dados de acesso dos portais usados |
| Login em duas etapas (2FA com aplicativo autenticador) | Não |

### Fase 5 — Pós-venda e IA
| Item | Precisa de decisão/serviço externo? |
|---|---|
| Portal do Cliente: unidades, boletos, andamento da obra, documentos, chamados | Boletos: **sim** — banco ou gateway (ex.: Asaas, Iugu, Cora) |
| Assistência técnica (chamados, vistoria, prazos) | Não |
| Pesquisas de satisfação | Não |
| IA: atendimento inicial de leads e leitura automática de documentos | **Sim** — provedor de IA (custo por uso) |
| Relatórios gerenciais e exportação | Não |

---

## 💡 Recomendado antes de vender para outras empresas
Não estava na especificação original, mas é necessário para cobrar mensalidade:

1. **Área de planos e cobrança** — planos, limites por empresa, cobrança recorrente e bloqueio por inadimplência
2. **Importação de dados** (planilha) para quem vem de outro CRM
3. **Cadastro de nova empresa (onboarding)** sem precisar de técnico
4. **Jurídico e segurança** — contrato SaaS, termos de uso, política de privacidade (LGPD), rotina de backup
5. **Piloto** — usar 2 a 3 meses na própria imobiliária antes de vender

---

## ⚠️ Pendências e cuidados atuais
- Os usuários de demonstração usam a senha `ntcrm123` — **trocar antes de colocar dados reais**
  (ou criar usuários reais e desativar os de demonstração).
- O banco de produção está com **dados de demonstração** (16 reservas, 7 repasses, 14 comissões).
  Antes de usar de verdade, combinar a limpeza desses dados.
- Backup dos dados: feito pelo painel do Supabase (Database → Backups).

---

## Como validar cada fase
Cada fase só é considerada concluída quando tem: migrations do banco, dados de demonstração
atualizados, testes automáticos passando (hoje: 126 testes de regras + 12 testes de fluxo no
navegador), build sem erros e publicação conferida no site.

Detalhes técnicos (arquitetura, modelo de dados, regras) em [`CLAUDE.md`](./CLAUDE.md);
como rodar localmente e usuários de demonstração em [`README.md`](./README.md).
