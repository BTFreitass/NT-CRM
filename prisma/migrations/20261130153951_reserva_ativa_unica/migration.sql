-- Regra 7 do CLAUDE.md: uma unidade só pode ter UMA reserva ativa.
-- Índice único parcial (o Prisma não modela índices parciais).
CREATE UNIQUE INDEX "Reserva_unidade_ativa_unica" ON "Reserva" ("unidadeId") WHERE "ativa" = true;
