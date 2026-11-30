import { createHash } from "node:crypto";

/**
 * Chave de assinatura das sessões. Usa AUTH_SECRET quando existe; senão deriva uma
 * chave estável de um segredo de servidor criado pela integração Supabase da Vercel
 * (nunca exposto ao navegador). Sem nenhum dos dois, o Auth.js acusa a falta.
 */
export function segredoAuth(): string | undefined {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  const base = process.env.SUPABASE_JWT_SECRET ?? process.env.POSTGRES_PASSWORD;
  if (!base) return undefined;
  return createHash("sha256").update(`nt-crm:auth:${base}`).digest("base64url");
}
