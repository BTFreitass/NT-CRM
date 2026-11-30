-- AlterTable
ALTER TABLE "Reserva" ADD COLUMN     "distratadaEm" TIMESTAMP(3),
ADD COLUMN     "motivoDistrato" TEXT,
ADD COLUMN     "multaDistrato" DECIMAL(14,2),
ADD COLUMN     "valorDevolvido" DECIMAL(14,2);
