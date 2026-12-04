-- Documentação separada PF / PJ em Pessoa e Documento
ALTER TABLE "Pessoa" ADD COLUMN IF NOT EXISTS "tipoPessoa" TEXT NOT NULL DEFAULT 'PF';
ALTER TABLE "Pessoa" ADD COLUMN IF NOT EXISTS "razaoSocial" TEXT;
ALTER TABLE "Pessoa" ADD COLUMN IF NOT EXISTS "cnpj" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "Pessoa_empresaId_cnpj_key" ON "Pessoa"("empresaId", "cnpj");

ALTER TABLE "Documento" ADD COLUMN IF NOT EXISTS "categoriaPessoa" TEXT NOT NULL DEFAULT 'PF';

-- Módulo Completo de Consórcio Imobiliário
CREATE TABLE IF NOT EXISTS "ConsorcioCota" (
  "id" TEXT NOT NULL,
  "empresaId" TEXT NOT NULL,
  "corretorId" TEXT NOT NULL,
  "clienteNome" TEXT NOT NULL,
  "clienteTelefone" TEXT,
  "administradora" TEXT NOT NULL,
  "grupo" TEXT,
  "cota" TEXT,
  "valorCarta" DECIMAL(14, 2) NOT NULL,
  "embutidoPct" DECIMAL(6, 2) NOT NULL DEFAULT 25,
  "taxaAdmPct" DECIMAL(6, 2) NOT NULL DEFAULT 18.5,
  "taxaAdesaoPct" DECIMAL(6, 2) NOT NULL DEFAULT 0.5,
  "modoAdesao" TEXT NOT NULL DEFAULT 'PRIMEIRA',
  "fundoReservaPct" DECIMAL(6, 2) NOT NULL DEFAULT 3,
  "seguroMensalPct" DECIMAL(6, 4) NOT NULL DEFAULT 0.061,
  "reducaoParcelaPct" DECIMAL(6, 2) NOT NULL DEFAULT 50,
  "assembleiasRealizadas" INTEGER NOT NULL DEFAULT 0,
  "prazoRestante" INTEGER NOT NULL DEFAULT 120,
  "mesContemplacaoSimulado" INTEGER NOT NULL DEFAULT 6,
  "lanceLivreProprio" DECIMAL(14, 2) NOT NULL DEFAULT 0,
  "valorParcela" DECIMAL(14, 2) NOT NULL,
  "dataAssembleia" TIMESTAMP(3),
  "status" TEXT NOT NULL DEFAULT 'SIMULACAO',
  "observacoes" TEXT,
  "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "atualizadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ConsorcioCota_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ConsorcioCota_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "ConsorcioCota_corretorId_fkey" FOREIGN KEY ("corretorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "ConsorcioCota_empresaId_status_idx" ON "ConsorcioCota"("empresaId", "status");
CREATE INDEX IF NOT EXISTS "ConsorcioCota_empresaId_corretorId_idx" ON "ConsorcioCota"("empresaId", "corretorId");
