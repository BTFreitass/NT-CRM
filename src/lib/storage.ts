/**
 * Armazenamento de arquivos (S3 compatível / Supabase Storage via URLs assinadas).
 * Fase 1: anexos são guardados como link informado pelo usuário. O upload real
 * chega na Fase 2, junto com os documentos de pré-cadastro e reserva.
 */
export const storageConfigurado = Boolean(process.env.STORAGE_BUCKET);
