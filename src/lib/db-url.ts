/**
 * URL do banco. Localmente vem de DATABASE_URL; na Vercel com a integração do
 * Supabase vêm POSTGRES_URL (pooler, para o app) e POSTGRES_URL_NON_POOLING
 * (conexão direta, para migrations).
 */
export function urlBanco(uso: "app" | "migracao" = "app") {
  const url =
    process.env.DATABASE_URL ??
    (uso === "migracao"
      ? (process.env.POSTGRES_URL_NON_POOLING ?? process.env.POSTGRES_URL)
      : (process.env.POSTGRES_URL ?? process.env.POSTGRES_URL_NON_POOLING));
  if (!url) return undefined;
  return compatibilizarSsl(url);
}

/**
 * O driver `pg` trata sslmode=require como verificação completa do certificado, o que
 * falha com o pooler do Supabase. Com uselibpqcompat=true ele segue a semântica do libpq
 * (criptografado, sem verificar a cadeia), que é o comportamento esperado pelo Supabase.
 */
export function compatibilizarSsl(url: string) {
  if (!/sslmode=require/.test(url) || /uselibpqcompat=/.test(url)) return url;
  return url + (url.includes("?") ? "&" : "?") + "uselibpqcompat=true";
}
