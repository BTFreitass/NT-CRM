-- CreateEnum
CREATE TYPE "StatusPlantao" AS ENUM ('DISPONIVEL', 'EM_ATENDIMENTO', 'PAUSADO', 'ENCERRADO');

-- CreateEnum
CREATE TYPE "TipoIntegracao" AS ENUM ('WHATSAPP', 'ASSINATURA_ELETRONICA');

-- AlterTable
ALTER TABLE "Usuario" ADD COLUMN     "totpAtivo" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "totpBackupHashes" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "Contrato" ADD COLUMN     "assinaturaExternaId" TEXT,
ADD COLUMN     "assinaturaProvedor" TEXT,
ADD COLUMN     "assinaturaUrl" TEXT;

-- CreateTable
CREATE TABLE "FilaDistribuicao" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "empreendimentoId" TEXT,
    "imobiliariaId" TEXT,
    "origem" TEXT,
    "ativa" BOOLEAN NOT NULL DEFAULT true,
    "prioridade" INTEGER NOT NULL DEFAULT 0,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FilaDistribuicao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FilaMembro" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "filaId" TEXT NOT NULL,
    "corretorId" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "recebidos" INTEGER NOT NULL DEFAULT 0,
    "ultimoRecebidoEm" TIMESTAMP(3),

    CONSTRAINT "FilaMembro_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Plantao" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "empreendimentoId" TEXT,
    "corretorId" TEXT NOT NULL,
    "status" "StatusPlantao" NOT NULL DEFAULT 'DISPONIVEL',
    "posicao" INTEGER NOT NULL DEFAULT 0,
    "atendimentos" INTEGER NOT NULL DEFAULT 0,
    "checkInEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "checkOutEm" TIMESTAMP(3),
    "ultimoAtendimentoEm" TIMESTAMP(3),
    "observacoes" TEXT,

    CONSTRAINT "Plantao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebhookEntrada" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "origem" TEXT NOT NULL,
    "empreendimentoId" TEXT,
    "token" TEXT NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "recebidos" INTEGER NOT NULL DEFAULT 0,
    "ultimoRecebidoEm" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WebhookEntrada_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebhookLog" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "webhookId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "leadId" TEXT,
    "mensagem" TEXT,
    "payload" JSONB NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WebhookLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IntegracaoConfig" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "tipo" "TipoIntegracao" NOT NULL,
    "provedor" TEXT NOT NULL DEFAULT 'SIMULACAO',
    "ativa" BOOLEAN NOT NULL DEFAULT false,
    "modoSimulacao" BOOLEAN NOT NULL DEFAULT true,
    "config" JSONB NOT NULL DEFAULT '{}',
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IntegracaoConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IntegracaoLog" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "tipo" "TipoIntegracao" NOT NULL,
    "provedor" TEXT NOT NULL,
    "evento" TEXT NOT NULL,
    "entidade" TEXT,
    "entidadeId" TEXT,
    "destino" TEXT,
    "status" TEXT NOT NULL,
    "detalhes" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IntegracaoLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FilaDistribuicao_empresaId_ativa_idx" ON "FilaDistribuicao"("empresaId", "ativa");

-- CreateIndex
CREATE INDEX "FilaMembro_empresaId_filaId_idx" ON "FilaMembro"("empresaId", "filaId");

-- CreateIndex
CREATE UNIQUE INDEX "FilaMembro_filaId_corretorId_key" ON "FilaMembro"("filaId", "corretorId");

-- CreateIndex
CREATE INDEX "Plantao_empresaId_status_posicao_idx" ON "Plantao"("empresaId", "status", "posicao");

-- CreateIndex
CREATE INDEX "Plantao_empresaId_corretorId_status_idx" ON "Plantao"("empresaId", "corretorId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "WebhookEntrada_token_key" ON "WebhookEntrada"("token");

-- CreateIndex
CREATE INDEX "WebhookEntrada_empresaId_idx" ON "WebhookEntrada"("empresaId");

-- CreateIndex
CREATE INDEX "WebhookLog_empresaId_webhookId_criadoEm_idx" ON "WebhookLog"("empresaId", "webhookId", "criadoEm");

-- CreateIndex
CREATE UNIQUE INDEX "IntegracaoConfig_empresaId_tipo_key" ON "IntegracaoConfig"("empresaId", "tipo");

-- CreateIndex
CREATE INDEX "IntegracaoLog_empresaId_tipo_criadoEm_idx" ON "IntegracaoLog"("empresaId", "tipo", "criadoEm");

-- AddForeignKey
ALTER TABLE "FilaDistribuicao" ADD CONSTRAINT "FilaDistribuicao_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FilaDistribuicao" ADD CONSTRAINT "FilaDistribuicao_empreendimentoId_fkey" FOREIGN KEY ("empreendimentoId") REFERENCES "Empreendimento"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FilaDistribuicao" ADD CONSTRAINT "FilaDistribuicao_imobiliariaId_fkey" FOREIGN KEY ("imobiliariaId") REFERENCES "Imobiliaria"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FilaMembro" ADD CONSTRAINT "FilaMembro_filaId_fkey" FOREIGN KEY ("filaId") REFERENCES "FilaDistribuicao"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FilaMembro" ADD CONSTRAINT "FilaMembro_corretorId_fkey" FOREIGN KEY ("corretorId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Plantao" ADD CONSTRAINT "Plantao_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Plantao" ADD CONSTRAINT "Plantao_empreendimentoId_fkey" FOREIGN KEY ("empreendimentoId") REFERENCES "Empreendimento"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Plantao" ADD CONSTRAINT "Plantao_corretorId_fkey" FOREIGN KEY ("corretorId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebhookEntrada" ADD CONSTRAINT "WebhookEntrada_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebhookEntrada" ADD CONSTRAINT "WebhookEntrada_empreendimentoId_fkey" FOREIGN KEY ("empreendimentoId") REFERENCES "Empreendimento"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebhookLog" ADD CONSTRAINT "WebhookLog_webhookId_fkey" FOREIGN KEY ("webhookId") REFERENCES "WebhookEntrada"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IntegracaoConfig" ADD CONSTRAINT "IntegracaoConfig_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IntegracaoLog" ADD CONSTRAINT "IntegracaoLog_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
