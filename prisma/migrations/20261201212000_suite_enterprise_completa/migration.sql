-- CreateTable ChaveMovimentacao
CREATE TABLE "ChaveMovimentacao" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "codigoChave" TEXT NOT NULL,
    "imovelTitulo" TEXT NOT NULL,
    "responsavelNome" TEXT NOT NULL,
    "finalidade" TEXT NOT NULL DEFAULT 'Visita',
    "status" TEXT NOT NULL DEFAULT 'EMPRESTADA',
    "retiradaEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "previsaoDevolucao" TIMESTAMP(3),
    "devolvidaEm" TIMESTAMP(3),
    "observacoes" TEXT,
    CONSTRAINT "ChaveMovimentacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable LancamentoFinanceiro
CREATE TABLE "LancamentoFinanceiro" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "valor" DECIMAL(14,2) NOT NULL,
    "vencimento" TIMESTAMP(3) NOT NULL,
    "pagoEm" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'ABERTO',
    "contaBancaria" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LancamentoFinanceiro_pkey" PRIMARY KEY ("id")
);

-- CreateTable AssinaturaDocumento
CREATE TABLE "AssinaturaDocumento" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "conteudoTexto" TEXT NOT NULL,
    "hashSha256" TEXT NOT NULL,
    "signatarioNome" TEXT NOT NULL,
    "signatarioEmail" TEXT,
    "signatarioCpf" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDENTE',
    "assinadoEm" TIMESTAMP(3),
    "assinaturaIp" TEXT,
    "assinaturaUserAgent" TEXT,
    "assinaturaImagem" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AssinaturaDocumento_pkey" PRIMARY KEY ("id")
);

-- CreateTable IndiceReajuste
CREATE TABLE "IndiceReajuste" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "sigla" TEXT NOT NULL,
    "competencia" TEXT NOT NULL,
    "percentual" DECIMAL(8,4) NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "IndiceReajuste_pkey" PRIMARY KEY ("id")
);

-- CreateTable SeguroImobiliario
CREATE TABLE "SeguroImobiliario" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "seguradora" TEXT NOT NULL,
    "apolice" TEXT,
    "clienteNome" TEXT NOT NULL,
    "imovelReferencia" TEXT NOT NULL,
    "valorPremio" DECIMAL(14,2) NOT NULL,
    "vigenciaInicio" TIMESTAMP(3) NOT NULL,
    "vigenciaFim" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ATIVO',
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SeguroImobiliario_pkey" PRIMARY KEY ("id")
);

-- CreateTable TreinamentoVideo
CREATE TABLE "TreinamentoVideo" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "urlVideo" TEXT NOT NULL,
    "duracao" TEXT,
    "descricao" TEXT,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TreinamentoVideo_pkey" PRIMARY KEY ("id")
);

-- CreateTable EnvioDocumentoToken
CREATE TABLE "EnvioDocumentoToken" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "preCadastroId" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expiraEm" TIMESTAMP(3) NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "EnvioDocumentoToken_pkey" PRIMARY KEY ("id")
);

-- Indexes & Uniques
CREATE INDEX "ChaveMovimentacao_empresaId_status_idx" ON "ChaveMovimentacao"("empresaId", "status");
CREATE INDEX "LancamentoFinanceiro_empresaId_tipo_status_idx" ON "LancamentoFinanceiro"("empresaId", "tipo", "status");
CREATE INDEX "LancamentoFinanceiro_empresaId_vencimento_idx" ON "LancamentoFinanceiro"("empresaId", "vencimento");
CREATE UNIQUE INDEX "AssinaturaDocumento_token_key" ON "AssinaturaDocumento"("token");
CREATE INDEX "AssinaturaDocumento_empresaId_status_idx" ON "AssinaturaDocumento"("empresaId", "status");
CREATE UNIQUE INDEX "IndiceReajuste_empresaId_sigla_competencia_key" ON "IndiceReajuste"("empresaId", "sigla", "competencia");
CREATE INDEX "IndiceReajuste_empresaId_sigla_idx" ON "IndiceReajuste"("empresaId", "sigla");
CREATE INDEX "SeguroImobiliario_empresaId_status_idx" ON "SeguroImobiliario"("empresaId", "status");
CREATE INDEX "TreinamentoVideo_empresaId_categoria_idx" ON "TreinamentoVideo"("empresaId", "categoria");
CREATE UNIQUE INDEX "EnvioDocumentoToken_token_key" ON "EnvioDocumentoToken"("token");
CREATE INDEX "EnvioDocumentoToken_empresaId_preCadastroId_idx" ON "EnvioDocumentoToken"("empresaId", "preCadastroId");

-- Foreign Keys
ALTER TABLE "ChaveMovimentacao" ADD CONSTRAINT "ChaveMovimentacao_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "LancamentoFinanceiro" ADD CONSTRAINT "LancamentoFinanceiro_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "AssinaturaDocumento" ADD CONSTRAINT "AssinaturaDocumento_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "IndiceReajuste" ADD CONSTRAINT "IndiceReajuste_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "SeguroImobiliario" ADD CONSTRAINT "SeguroImobiliario_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "TreinamentoVideo" ADD CONSTRAINT "TreinamentoVideo_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "EnvioDocumentoToken" ADD CONSTRAINT "EnvioDocumentoToken_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
