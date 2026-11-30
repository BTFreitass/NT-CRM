-- CreateEnum
CREATE TYPE "StatusBoleto" AS ENUM ('ABERTO', 'PAGO', 'VENCIDO', 'CANCELADO');

-- CreateEnum
CREATE TYPE "StatusChamado" AS ENUM ('ABERTO', 'EM_ANALISE', 'VISTORIA_AGENDADA', 'EM_EXECUCAO', 'CONCLUIDO', 'CANCELADO');

-- CreateEnum
CREATE TYPE "TipoPesquisa" AS ENUM ('COMPRA', 'ENTREGA', 'ASSISTENCIA');

-- CreateTable
CREATE TABLE "Boleto" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "reservaId" TEXT NOT NULL,
    "parcelaRef" TEXT,
    "descricao" TEXT NOT NULL,
    "nossoNumero" TEXT NOT NULL,
    "linhaDigitavel" TEXT NOT NULL,
    "vencimento" TIMESTAMP(3) NOT NULL,
    "valor" DECIMAL(14,2) NOT NULL,
    "status" "StatusBoleto" NOT NULL DEFAULT 'ABERTO',
    "provedor" TEXT NOT NULL DEFAULT 'SIMULACAO',
    "urlBoleto" TEXT,
    "pagoEm" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Boleto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EtapaObra" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "empreendimentoId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "percentual" INTEGER NOT NULL DEFAULT 0,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EtapaObra_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChamadoAssistencia" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "protocolo" TEXT NOT NULL,
    "reservaId" TEXT NOT NULL,
    "pessoaId" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "prioridade" "Prioridade" NOT NULL DEFAULT 'MEDIA',
    "status" "StatusChamado" NOT NULL DEFAULT 'ABERTO',
    "dataVistoria" TIMESTAMP(3),
    "prazoConclusao" TIMESTAMP(3),
    "laudo" TEXT,
    "responsavelId" TEXT,
    "concluidoEm" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ChamadoAssistencia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PesquisaSatisfacao" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "reservaId" TEXT NOT NULL,
    "pessoaId" TEXT NOT NULL,
    "etapa" "TipoPesquisa" NOT NULL,
    "nota" INTEGER,
    "comentario" TEXT,
    "respondidaEm" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PesquisaSatisfacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnaliseIA" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "provedor" TEXT NOT NULL,
    "entrada" TEXT NOT NULL,
    "resultado" JSONB NOT NULL,
    "usuarioId" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AnaliseIA_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Boleto_empresaId_reservaId_idx" ON "Boleto"("empresaId", "reservaId");

-- CreateIndex
CREATE INDEX "Boleto_empresaId_status_vencimento_idx" ON "Boleto"("empresaId", "status", "vencimento");

-- CreateIndex
CREATE INDEX "EtapaObra_empresaId_empreendimentoId_ordem_idx" ON "EtapaObra"("empresaId", "empreendimentoId", "ordem");

-- CreateIndex
CREATE UNIQUE INDEX "ChamadoAssistencia_empresaId_protocolo_key" ON "ChamadoAssistencia"("empresaId", "protocolo");

-- CreateIndex
CREATE INDEX "ChamadoAssistencia_empresaId_status_idx" ON "ChamadoAssistencia"("empresaId", "status");

-- CreateIndex
CREATE INDEX "ChamadoAssistencia_empresaId_pessoaId_idx" ON "ChamadoAssistencia"("empresaId", "pessoaId");

-- CreateIndex
CREATE INDEX "PesquisaSatisfacao_empresaId_etapa_idx" ON "PesquisaSatisfacao"("empresaId", "etapa");

-- CreateIndex
CREATE INDEX "PesquisaSatisfacao_empresaId_pessoaId_idx" ON "PesquisaSatisfacao"("empresaId", "pessoaId");

-- CreateIndex
CREATE INDEX "AnaliseIA_empresaId_tipo_criadoEm_idx" ON "AnaliseIA"("empresaId", "tipo", "criadoEm");

-- AddForeignKey
ALTER TABLE "Boleto" ADD CONSTRAINT "Boleto_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Boleto" ADD CONSTRAINT "Boleto_reservaId_fkey" FOREIGN KEY ("reservaId") REFERENCES "Reserva"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EtapaObra" ADD CONSTRAINT "EtapaObra_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EtapaObra" ADD CONSTRAINT "EtapaObra_empreendimentoId_fkey" FOREIGN KEY ("empreendimentoId") REFERENCES "Empreendimento"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChamadoAssistencia" ADD CONSTRAINT "ChamadoAssistencia_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChamadoAssistencia" ADD CONSTRAINT "ChamadoAssistencia_reservaId_fkey" FOREIGN KEY ("reservaId") REFERENCES "Reserva"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChamadoAssistencia" ADD CONSTRAINT "ChamadoAssistencia_pessoaId_fkey" FOREIGN KEY ("pessoaId") REFERENCES "Pessoa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChamadoAssistencia" ADD CONSTRAINT "ChamadoAssistencia_responsavelId_fkey" FOREIGN KEY ("responsavelId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PesquisaSatisfacao" ADD CONSTRAINT "PesquisaSatisfacao_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PesquisaSatisfacao" ADD CONSTRAINT "PesquisaSatisfacao_reservaId_fkey" FOREIGN KEY ("reservaId") REFERENCES "Reserva"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PesquisaSatisfacao" ADD CONSTRAINT "PesquisaSatisfacao_pessoaId_fkey" FOREIGN KEY ("pessoaId") REFERENCES "Pessoa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnaliseIA" ADD CONSTRAINT "AnaliseIA_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnaliseIA" ADD CONSTRAINT "AnaliseIA_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;
