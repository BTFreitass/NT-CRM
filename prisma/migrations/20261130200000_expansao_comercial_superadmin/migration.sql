-- CreateEnum
CREATE TYPE "FinalidadeImovel" AS ENUM ('VENDA', 'LOCACAO', 'AMBOS');

-- CreateEnum
CREATE TYPE "StatusImovelAvulso" AS ENUM ('DISPONIVEL', 'RESERVADO', 'VENDIDO', 'ALUGADO', 'INATIVO');

-- AlterTable
ALTER TABLE "Empresa" ADD COLUMN     "aceiteTermosEm" TIMESTAMP(3),
ADD COLUMN     "asaasCustomerId" TEXT,
ADD COLUMN     "versaoTermos" TEXT;

-- AlterTable
ALTER TABLE "Usuario" ADD COLUMN     "superAdmin" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "FaturaSaaS" ADD COLUMN     "asaasPaymentId" TEXT;

-- CreateTable
CREATE TABLE "TemplateMensagem" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "categoria" TEXT NOT NULL DEFAULT 'WhatsApp',
    "texto" TEXT NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TemplateMensagem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MaterialEmpreendimento" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "empreendimentoId" TEXT,
    "titulo" TEXT NOT NULL,
    "tipo" TEXT NOT NULL DEFAULT 'BOOK',
    "url" TEXT NOT NULL,
    "descricao" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MaterialEmpreendimento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Comunicado" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "conteudo" TEXT NOT NULL,
    "destaque" BOOLEAN NOT NULL DEFAULT false,
    "autorId" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Comunicado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ImovelAvulso" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "finalidade" "FinalidadeImovel" NOT NULL DEFAULT 'VENDA',
    "status" "StatusImovelAvulso" NOT NULL DEFAULT 'DISPONIVEL',
    "valorVenda" DECIMAL(14,2),
    "valorLocacao" DECIMAL(14,2),
    "condominio" DECIMAL(14,2),
    "iptu" DECIMAL(14,2),
    "areaUtil" DECIMAL(10,2),
    "quartos" INTEGER NOT NULL DEFAULT 0,
    "suites" INTEGER NOT NULL DEFAULT 0,
    "banheiros" INTEGER NOT NULL DEFAULT 1,
    "vagas" INTEGER NOT NULL DEFAULT 0,
    "cep" TEXT,
    "endereco" TEXT,
    "bairro" TEXT NOT NULL,
    "cidade" TEXT NOT NULL,
    "uf" CHAR(2) NOT NULL,
    "descricao" TEXT,
    "fotoCapaUrl" TEXT,
    "proprietarioNome" TEXT,
    "proprietarioTelefone" TEXT,
    "publicarPortais" BOOLEAN NOT NULL DEFAULT true,
    "captadorId" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ImovelAvulso_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FaturaSaaS_asaasPaymentId_key" ON "FaturaSaaS"("asaasPaymentId");

-- CreateIndex
CREATE INDEX "TemplateMensagem_empresaId_ativo_idx" ON "TemplateMensagem"("empresaId", "ativo");

-- CreateIndex
CREATE INDEX "MaterialEmpreendimento_empresaId_empreendimentoId_idx" ON "MaterialEmpreendimento"("empresaId", "empreendimentoId");

-- CreateIndex
CREATE INDEX "Comunicado_empresaId_criadoEm_idx" ON "Comunicado"("empresaId", "criadoEm");

-- CreateIndex
CREATE UNIQUE INDEX "ImovelAvulso_empresaId_codigo_key" ON "ImovelAvulso"("empresaId", "codigo");

-- CreateIndex
CREATE INDEX "ImovelAvulso_empresaId_status_publicarPortais_idx" ON "ImovelAvulso"("empresaId", "status", "publicarPortais");

-- AddForeignKey
ALTER TABLE "TemplateMensagem" ADD CONSTRAINT "TemplateMensagem_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MaterialEmpreendimento" ADD CONSTRAINT "MaterialEmpreendimento_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MaterialEmpreendimento" ADD CONSTRAINT "MaterialEmpreendimento_empreendimentoId_fkey" FOREIGN KEY ("empreendimentoId") REFERENCES "Empreendimento"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comunicado" ADD CONSTRAINT "Comunicado_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comunicado" ADD CONSTRAINT "Comunicado_autorId_fkey" FOREIGN KEY ("autorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ImovelAvulso" ADD CONSTRAINT "ImovelAvulso_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ImovelAvulso" ADD CONSTRAINT "ImovelAvulso_captadorId_fkey" FOREIGN KEY ("captadorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;
