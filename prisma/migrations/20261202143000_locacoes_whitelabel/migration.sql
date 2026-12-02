-- White-Label por empresa (logo e cor primária opcionais)
ALTER TABLE "Empresa" ADD COLUMN IF NOT EXISTS "logoUrl" TEXT;
ALTER TABLE "Empresa" ADD COLUMN IF NOT EXISTS "corPrimaria" TEXT;

-- Módulo completo de Locação (contratos, repasse ao proprietário, reajuste e vistoria)
CREATE TABLE IF NOT EXISTS "ContratoLocacao" (
  "id" TEXT NOT NULL,
  "empresaId" TEXT NOT NULL,
  "imovelReferencia" TEXT NOT NULL,
  "proprietarioNome" TEXT NOT NULL,
  "inquilinoNome" TEXT NOT NULL,
  "inquilinoTelefone" TEXT,
  "valorAluguel" DECIMAL(14, 2) NOT NULL,
  "taxaAdmPercentual" DECIMAL(5, 2) NOT NULL DEFAULT 10,
  "diaVencimento" INTEGER NOT NULL DEFAULT 10,
  "indiceReajuste" TEXT NOT NULL DEFAULT 'IGP-M',
  "inicioVigencia" TIMESTAMP(3) NOT NULL,
  "fimVigencia" TIMESTAMP(3) NOT NULL,
  "vistoriaEntrada" TEXT NOT NULL DEFAULT 'PENDENTE',
  "vistoriaSaida" TEXT NOT NULL DEFAULT 'NAO_APLICAVEL',
  "status" TEXT NOT NULL DEFAULT 'ATIVO',
  "observacoes" TEXT,
  "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "atualizadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ContratoLocacao_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ContratoLocacao_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "ContratoLocacao_empresaId_status_idx" ON "ContratoLocacao"("empresaId", "status");
