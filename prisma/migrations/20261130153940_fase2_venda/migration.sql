-- CreateEnum
CREATE TYPE "TipoSerie" AS ENUM ('SINAL', 'MENSAL', 'INTERMEDIARIA', 'CHAVES', 'FINANCIAMENTO');

-- CreateEnum
CREATE TYPE "TipoAssociado" AS ENUM ('CONJUGE', 'COMPOSITOR_RENDA', 'COCOMPRADOR');

-- CreateEnum
CREATE TYPE "StatusContrato" AS ENUM ('RASCUNHO', 'ENVIADO', 'ASSINADO', 'CANCELADO');

-- AlterTable
ALTER TABLE "Documento" ADD COLUMN     "mimeType" TEXT,
ADD COLUMN     "motivoRecusa" TEXT,
ADD COLUMN     "tamanho" INTEGER;

-- CreateTable
CREATE TABLE "TabelaPreco" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "empreendimentoId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "vigenciaInicio" TIMESTAMP(3) NOT NULL,
    "vigenciaFim" TIMESTAMP(3),
    "ativa" BOOLEAN NOT NULL DEFAULT true,
    "indexador" TEXT,
    "descontoMaximo" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TabelaPreco_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TabelaPrecoItem" (
    "tabelaId" TEXT NOT NULL,
    "unidadeId" TEXT NOT NULL,
    "valor" DECIMAL(14,2) NOT NULL,

    CONSTRAINT "TabelaPrecoItem_pkey" PRIMARY KEY ("tabelaId","unidadeId")
);

-- CreateTable
CREATE TABLE "TabelaPrecoSerie" (
    "id" TEXT NOT NULL,
    "tabelaId" TEXT NOT NULL,
    "tipo" "TipoSerie" NOT NULL,
    "percentual" DECIMAL(6,3) NOT NULL,
    "parcelas" INTEGER NOT NULL DEFAULT 1,
    "inicioMeses" INTEGER NOT NULL DEFAULT 0,
    "intervaloMeses" INTEGER NOT NULL DEFAULT 1,
    "ordem" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "TabelaPrecoSerie_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PreCadastro" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "pessoaId" TEXT NOT NULL,
    "leadId" TEXT,
    "empreendimentoId" TEXT NOT NULL,
    "corretorId" TEXT NOT NULL,
    "correspondenteId" TEXT,
    "situacaoId" TEXT NOT NULL,
    "rendaComprovada" DECIMAL(14,2) NOT NULL,
    "fgts" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "entradaDisponivel" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "banco" TEXT,
    "valorAvaliacao" DECIMAL(14,2),
    "valorFinanciamento" DECIMAL(14,2),
    "subsidio" DECIMAL(14,2),
    "prazoMeses" INTEGER,
    "taxaJuros" DECIMAL(6,3),
    "parecer" TEXT,
    "observacoes" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PreCadastro_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Reserva" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "unidadeId" TEXT NOT NULL,
    "pessoaId" TEXT NOT NULL,
    "leadId" TEXT,
    "preCadastroId" TEXT,
    "corretorId" TEXT NOT NULL,
    "imobiliariaId" TEXT,
    "tabelaPrecoId" TEXT,
    "situacaoId" TEXT NOT NULL,
    "valorTabela" DECIMAL(14,2) NOT NULL,
    "valorTotal" DECIMAL(14,2) NOT NULL,
    "validadeAte" TIMESTAMP(3) NOT NULL,
    "aprovada" BOOLEAN NOT NULL DEFAULT false,
    "aprovadaEm" TIMESTAMP(3),
    "aprovadaPorId" TEXT,
    "alteradaAposAprovacao" BOOLEAN NOT NULL DEFAULT false,
    "contratoAssinado" BOOLEAN NOT NULL DEFAULT false,
    "ativa" BOOLEAN NOT NULL DEFAULT true,
    "motivoCancelamento" TEXT,
    "observacoes" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Reserva_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReservaAssociado" (
    "reservaId" TEXT NOT NULL,
    "pessoaId" TEXT NOT NULL,
    "tipo" "TipoAssociado" NOT NULL,

    CONSTRAINT "ReservaAssociado_pkey" PRIMARY KEY ("reservaId","pessoaId")
);

-- CreateTable
CREATE TABLE "ReservaParcela" (
    "id" TEXT NOT NULL,
    "reservaId" TEXT NOT NULL,
    "serie" "TipoSerie" NOT NULL,
    "numero" INTEGER NOT NULL,
    "vencimento" TIMESTAMP(3) NOT NULL,
    "valor" DECIMAL(14,2) NOT NULL,

    CONSTRAINT "ReservaParcela_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ModeloContrato" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "empreendimentoId" TEXT,
    "nome" TEXT NOT NULL,
    "conteudo" TEXT NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ModeloContrato_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Contrato" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "reservaId" TEXT NOT NULL,
    "modeloId" TEXT,
    "titulo" TEXT NOT NULL,
    "conteudo" TEXT NOT NULL,
    "status" "StatusContrato" NOT NULL DEFAULT 'RASCUNHO',
    "geradoPorId" TEXT NOT NULL,
    "assinadoEm" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Contrato_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TabelaPreco_empresaId_empreendimentoId_idx" ON "TabelaPreco"("empresaId", "empreendimentoId");

-- CreateIndex
CREATE INDEX "PreCadastro_empresaId_corretorId_idx" ON "PreCadastro"("empresaId", "corretorId");

-- CreateIndex
CREATE INDEX "PreCadastro_empresaId_situacaoId_idx" ON "PreCadastro"("empresaId", "situacaoId");

-- CreateIndex
CREATE INDEX "Reserva_empresaId_corretorId_idx" ON "Reserva"("empresaId", "corretorId");

-- CreateIndex
CREATE INDEX "Reserva_empresaId_imobiliariaId_idx" ON "Reserva"("empresaId", "imobiliariaId");

-- CreateIndex
CREATE INDEX "Reserva_empresaId_situacaoId_idx" ON "Reserva"("empresaId", "situacaoId");

-- CreateIndex
CREATE INDEX "Reserva_unidadeId_ativa_idx" ON "Reserva"("unidadeId", "ativa");

-- CreateIndex
CREATE INDEX "ReservaParcela_reservaId_idx" ON "ReservaParcela"("reservaId");

-- CreateIndex
CREATE INDEX "ModeloContrato_empresaId_idx" ON "ModeloContrato"("empresaId");

-- CreateIndex
CREATE INDEX "Contrato_reservaId_idx" ON "Contrato"("reservaId");

-- CreateIndex
CREATE INDEX "Interacao_reservaId_idx" ON "Interacao"("reservaId");

-- AddForeignKey
ALTER TABLE "Interacao" ADD CONSTRAINT "Interacao_reservaId_fkey" FOREIGN KEY ("reservaId") REFERENCES "Reserva"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TabelaPreco" ADD CONSTRAINT "TabelaPreco_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TabelaPreco" ADD CONSTRAINT "TabelaPreco_empreendimentoId_fkey" FOREIGN KEY ("empreendimentoId") REFERENCES "Empreendimento"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TabelaPrecoItem" ADD CONSTRAINT "TabelaPrecoItem_tabelaId_fkey" FOREIGN KEY ("tabelaId") REFERENCES "TabelaPreco"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TabelaPrecoItem" ADD CONSTRAINT "TabelaPrecoItem_unidadeId_fkey" FOREIGN KEY ("unidadeId") REFERENCES "Unidade"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TabelaPrecoSerie" ADD CONSTRAINT "TabelaPrecoSerie_tabelaId_fkey" FOREIGN KEY ("tabelaId") REFERENCES "TabelaPreco"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PreCadastro" ADD CONSTRAINT "PreCadastro_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PreCadastro" ADD CONSTRAINT "PreCadastro_pessoaId_fkey" FOREIGN KEY ("pessoaId") REFERENCES "Pessoa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PreCadastro" ADD CONSTRAINT "PreCadastro_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PreCadastro" ADD CONSTRAINT "PreCadastro_empreendimentoId_fkey" FOREIGN KEY ("empreendimentoId") REFERENCES "Empreendimento"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PreCadastro" ADD CONSTRAINT "PreCadastro_corretorId_fkey" FOREIGN KEY ("corretorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PreCadastro" ADD CONSTRAINT "PreCadastro_correspondenteId_fkey" FOREIGN KEY ("correspondenteId") REFERENCES "Correspondente"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PreCadastro" ADD CONSTRAINT "PreCadastro_situacaoId_fkey" FOREIGN KEY ("situacaoId") REFERENCES "WorkflowSituacao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reserva" ADD CONSTRAINT "Reserva_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reserva" ADD CONSTRAINT "Reserva_unidadeId_fkey" FOREIGN KEY ("unidadeId") REFERENCES "Unidade"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reserva" ADD CONSTRAINT "Reserva_pessoaId_fkey" FOREIGN KEY ("pessoaId") REFERENCES "Pessoa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reserva" ADD CONSTRAINT "Reserva_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reserva" ADD CONSTRAINT "Reserva_preCadastroId_fkey" FOREIGN KEY ("preCadastroId") REFERENCES "PreCadastro"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reserva" ADD CONSTRAINT "Reserva_corretorId_fkey" FOREIGN KEY ("corretorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reserva" ADD CONSTRAINT "Reserva_imobiliariaId_fkey" FOREIGN KEY ("imobiliariaId") REFERENCES "Imobiliaria"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reserva" ADD CONSTRAINT "Reserva_tabelaPrecoId_fkey" FOREIGN KEY ("tabelaPrecoId") REFERENCES "TabelaPreco"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reserva" ADD CONSTRAINT "Reserva_situacaoId_fkey" FOREIGN KEY ("situacaoId") REFERENCES "WorkflowSituacao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReservaAssociado" ADD CONSTRAINT "ReservaAssociado_reservaId_fkey" FOREIGN KEY ("reservaId") REFERENCES "Reserva"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReservaAssociado" ADD CONSTRAINT "ReservaAssociado_pessoaId_fkey" FOREIGN KEY ("pessoaId") REFERENCES "Pessoa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReservaParcela" ADD CONSTRAINT "ReservaParcela_reservaId_fkey" FOREIGN KEY ("reservaId") REFERENCES "Reserva"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModeloContrato" ADD CONSTRAINT "ModeloContrato_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModeloContrato" ADD CONSTRAINT "ModeloContrato_empreendimentoId_fkey" FOREIGN KEY ("empreendimentoId") REFERENCES "Empreendimento"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contrato" ADD CONSTRAINT "Contrato_reservaId_fkey" FOREIGN KEY ("reservaId") REFERENCES "Reserva"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contrato" ADD CONSTRAINT "Contrato_modeloId_fkey" FOREIGN KEY ("modeloId") REFERENCES "ModeloContrato"("id") ON DELETE SET NULL ON UPDATE CASCADE;
