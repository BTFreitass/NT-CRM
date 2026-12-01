-- Add COORDENADOR to Perfil enum
ALTER TYPE "Perfil" ADD VALUE IF NOT EXISTS 'COORDENADOR';

-- CreateTable GrupoPermissao
CREATE TABLE "GrupoPermissao" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "escopoPerfil" "Perfil" NOT NULL,
    "imobiliariaId" TEXT,
    "correspondenteId" TEXT,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "permissoes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GrupoPermissao_pkey" PRIMARY KEY ("id")
);

-- CreateTable UsuarioGrupoPermissao
CREATE TABLE "UsuarioGrupoPermissao" (
    "usuarioId" TEXT NOT NULL,
    "grupoId" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UsuarioGrupoPermissao_pkey" PRIMARY KEY ("usuarioId","grupoId")
);

-- CreateIndex
CREATE INDEX "GrupoPermissao_empresaId_escopoPerfil_idx" ON "GrupoPermissao"("empresaId", "escopoPerfil");
CREATE INDEX "GrupoPermissao_imobiliariaId_idx" ON "GrupoPermissao"("imobiliariaId");
CREATE INDEX "GrupoPermissao_correspondenteId_idx" ON "GrupoPermissao"("correspondenteId");
CREATE INDEX "UsuarioGrupoPermissao_grupoId_idx" ON "UsuarioGrupoPermissao"("grupoId");

-- AddForeignKey
ALTER TABLE "GrupoPermissao" ADD CONSTRAINT "GrupoPermissao_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "GrupoPermissao" ADD CONSTRAINT "GrupoPermissao_imobiliariaId_fkey" FOREIGN KEY ("imobiliariaId") REFERENCES "Imobiliaria"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GrupoPermissao" ADD CONSTRAINT "GrupoPermissao_correspondenteId_fkey" FOREIGN KEY ("correspondenteId") REFERENCES "Correspondente"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "UsuarioGrupoPermissao" ADD CONSTRAINT "UsuarioGrupoPermissao_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "UsuarioGrupoPermissao" ADD CONSTRAINT "UsuarioGrupoPermissao_grupoId_fkey" FOREIGN KEY ("grupoId") REFERENCES "GrupoPermissao"("id") ON DELETE CASCADE ON UPDATE CASCADE;
