-- CreateEnum
CREATE TYPE "StatusAssinatura" AS ENUM ('TRIAL', 'ATIVA', 'INADIMPLENTE', 'CANCELADA');

-- CreateEnum
CREATE TYPE "StatusFatura" AS ENUM ('ABERTA', 'PAGA', 'VENCIDA', 'CANCELADA');

-- AlterTable
ALTER TABLE "Empresa" ADD COLUMN     "bloqueadaMotivo" TEXT,
ADD COLUMN     "limiteEmpreendimentos" INTEGER NOT NULL DEFAULT 5,
ADD COLUMN     "limiteLeads" INTEGER NOT NULL DEFAULT 500,
ADD COLUMN     "limiteUsuarios" INTEGER NOT NULL DEFAULT 10,
ADD COLUMN     "statusAssinatura" "StatusAssinatura" NOT NULL DEFAULT 'TRIAL',
ADD COLUMN     "trialAte" TIMESTAMP(3),
ADD COLUMN     "valorMensal" DECIMAL(14,2) NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "FaturaSaaS" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "competencia" TEXT NOT NULL,
    "plano" TEXT NOT NULL,
    "valor" DECIMAL(14,2) NOT NULL,
    "vencimento" TIMESTAMP(3) NOT NULL,
    "status" "StatusFatura" NOT NULL DEFAULT 'ABERTA',
    "linkPagamento" TEXT,
    "pagoEm" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FaturaSaaS_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FaturaSaaS_empresaId_status_vencimento_idx" ON "FaturaSaaS"("empresaId", "status", "vencimento");

-- AddForeignKey
ALTER TABLE "FaturaSaaS" ADD CONSTRAINT "FaturaSaaS_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
