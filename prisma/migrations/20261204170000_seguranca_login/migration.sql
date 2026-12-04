-- Troca de senha obrigatória e bloqueio temporário após tentativas de login erradas
ALTER TABLE "Usuario" ADD COLUMN "deveTrocarSenha" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Usuario" ADD COLUMN "falhasLogin" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Usuario" ADD COLUMN "bloqueadoAte" TIMESTAMP(3);
