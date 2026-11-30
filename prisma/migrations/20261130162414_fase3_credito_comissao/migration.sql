-- CreateEnum
CREATE TYPE "TipoBeneficiario" AS ENUM ('IMOBILIARIA', 'CORRETOR');

-- CreateTable
CREATE TABLE "Repasse" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "reservaId" TEXT NOT NULL,
    "correspondenteId" TEXT,
    "situacaoId" TEXT NOT NULL,
    "banco" TEXT,
    "numeroContrato" TEXT,
    "valorFinanciado" DECIMAL(14,2) NOT NULL,
    "valorSubsidio" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "valorFgts" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "valorAvaliacao" DECIMAL(14,2),
    "dataAssinatura" TIMESTAMP(3),
    "dataRegistro" TIMESTAMP(3),
    "previsaoLiberacao" TIMESTAMP(3),
    "dataLiberacao" TIMESTAMP(3),
    "observacoes" TEXT,
    "vencimentoEm" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Repasse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ComissaoRegra" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "empreendimentoId" TEXT,
    "imobiliariaId" TEXT,
    "corretorId" TEXT,
    "percentualImobiliaria" DECIMAL(6,3) NOT NULL DEFAULT 0,
    "percentualCorretor" DECIMAL(6,3) NOT NULL DEFAULT 0,
    "ativa" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ComissaoRegra_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Comissao" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "reservaId" TEXT NOT NULL,
    "regraId" TEXT,
    "situacaoId" TEXT NOT NULL,
    "beneficiario" "TipoBeneficiario" NOT NULL,
    "imobiliariaId" TEXT,
    "corretorId" TEXT,
    "percentual" DECIMAL(6,3) NOT NULL,
    "valorBase" DECIMAL(14,2) NOT NULL,
    "valor" DECIMAL(14,2) NOT NULL,
    "notaFiscal" TEXT,
    "previsaoPagamento" TIMESTAMP(3),
    "pagoEm" TIMESTAMP(3),
    "loteId" TEXT,
    "estornoDeId" TEXT,
    "observacoes" TEXT,
    "vencimentoEm" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Comissao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PagamentoLote" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "dataPagamento" TIMESTAMP(3) NOT NULL,
    "total" DECIMAL(14,2) NOT NULL,
    "criadoPorId" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PagamentoLote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cessao" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "reservaId" TEXT NOT NULL,
    "dePessoaId" TEXT NOT NULL,
    "paraPessoaId" TEXT NOT NULL,
    "taxa" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "motivo" TEXT,
    "usuarioId" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Cessao_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Repasse_reservaId_key" ON "Repasse"("reservaId");

-- CreateIndex
CREATE INDEX "Repasse_empresaId_situacaoId_idx" ON "Repasse"("empresaId", "situacaoId");

-- CreateIndex
CREATE INDEX "Repasse_empresaId_correspondenteId_idx" ON "Repasse"("empresaId", "correspondenteId");

-- CreateIndex
CREATE INDEX "ComissaoRegra_empresaId_idx" ON "ComissaoRegra"("empresaId");

-- CreateIndex
CREATE INDEX "Comissao_empresaId_situacaoId_idx" ON "Comissao"("empresaId", "situacaoId");

-- CreateIndex
CREATE INDEX "Comissao_empresaId_imobiliariaId_idx" ON "Comissao"("empresaId", "imobiliariaId");

-- CreateIndex
CREATE INDEX "Comissao_empresaId_corretorId_idx" ON "Comissao"("empresaId", "corretorId");

-- CreateIndex
CREATE INDEX "Comissao_reservaId_idx" ON "Comissao"("reservaId");

-- CreateIndex
CREATE INDEX "PagamentoLote_empresaId_idx" ON "PagamentoLote"("empresaId");

-- CreateIndex
CREATE INDEX "Cessao_reservaId_idx" ON "Cessao"("reservaId");

-- AddForeignKey
ALTER TABLE "Repasse" ADD CONSTRAINT "Repasse_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Repasse" ADD CONSTRAINT "Repasse_reservaId_fkey" FOREIGN KEY ("reservaId") REFERENCES "Reserva"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Repasse" ADD CONSTRAINT "Repasse_correspondenteId_fkey" FOREIGN KEY ("correspondenteId") REFERENCES "Correspondente"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Repasse" ADD CONSTRAINT "Repasse_situacaoId_fkey" FOREIGN KEY ("situacaoId") REFERENCES "WorkflowSituacao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComissaoRegra" ADD CONSTRAINT "ComissaoRegra_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComissaoRegra" ADD CONSTRAINT "ComissaoRegra_empreendimentoId_fkey" FOREIGN KEY ("empreendimentoId") REFERENCES "Empreendimento"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComissaoRegra" ADD CONSTRAINT "ComissaoRegra_imobiliariaId_fkey" FOREIGN KEY ("imobiliariaId") REFERENCES "Imobiliaria"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComissaoRegra" ADD CONSTRAINT "ComissaoRegra_corretorId_fkey" FOREIGN KEY ("corretorId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comissao" ADD CONSTRAINT "Comissao_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comissao" ADD CONSTRAINT "Comissao_reservaId_fkey" FOREIGN KEY ("reservaId") REFERENCES "Reserva"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comissao" ADD CONSTRAINT "Comissao_regraId_fkey" FOREIGN KEY ("regraId") REFERENCES "ComissaoRegra"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comissao" ADD CONSTRAINT "Comissao_situacaoId_fkey" FOREIGN KEY ("situacaoId") REFERENCES "WorkflowSituacao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comissao" ADD CONSTRAINT "Comissao_imobiliariaId_fkey" FOREIGN KEY ("imobiliariaId") REFERENCES "Imobiliaria"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comissao" ADD CONSTRAINT "Comissao_corretorId_fkey" FOREIGN KEY ("corretorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comissao" ADD CONSTRAINT "Comissao_loteId_fkey" FOREIGN KEY ("loteId") REFERENCES "PagamentoLote"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PagamentoLote" ADD CONSTRAINT "PagamentoLote_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cessao" ADD CONSTRAINT "Cessao_reservaId_fkey" FOREIGN KEY ("reservaId") REFERENCES "Reserva"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cessao" ADD CONSTRAINT "Cessao_dePessoaId_fkey" FOREIGN KEY ("dePessoaId") REFERENCES "Pessoa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cessao" ADD CONSTRAINT "Cessao_paraPessoaId_fkey" FOREIGN KEY ("paraPessoaId") REFERENCES "Pessoa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
