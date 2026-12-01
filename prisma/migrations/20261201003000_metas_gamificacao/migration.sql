-- CreateTable
CREATE TABLE "MetaComercial" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "corretorId" TEXT,
    "competencia" TEXT NOT NULL,
    "metaVgv" DECIMAL(14,2) NOT NULL,
    "metaVendas" INTEGER NOT NULL DEFAULT 0,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MetaComercial_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MetaComercial_empresaId_competencia_idx" ON "MetaComercial"("empresaId", "competencia");

-- AddForeignKey
ALTER TABLE "MetaComercial" ADD CONSTRAINT "MetaComercial_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MetaComercial" ADD CONSTRAINT "MetaComercial_corretorId_fkey" FOREIGN KEY ("corretorId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
