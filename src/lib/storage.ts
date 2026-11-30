import "server-only";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Armazenamento de arquivos.
 * - Produção (Vercel + integração Supabase): Supabase Storage, bucket privado "documentos",
 *   acessado pelo servidor com a service role; o download usa URL assinada de curta duração.
 * - Desenvolvimento/testes (sem Supabase): pasta local .uploads/.
 */
const BUCKET = "documentos";
export const TAMANHO_MAXIMO = 3.5 * 1024 * 1024; // abaixo do limite de 4,5 MB da Vercel
export const TIPOS_ACEITOS = ["application/pdf", "image/jpeg", "image/png", "image/webp", "image/heic"];

function supabase() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && chave ? { url: url.replace(/\/$/, ""), chave } : null;
}

export const modoArmazenamento = () => (supabase() ? "supabase" : "local");
const PASTA_LOCAL = path.join(process.cwd(), ".uploads");

let bucketGarantido = false;
async function garantirBucket(s: { url: string; chave: string }) {
  if (bucketGarantido) return;
  const r = await fetch(`${s.url}/storage/v1/bucket`, {
    method: "POST",
    headers: { Authorization: `Bearer ${s.chave}`, apikey: s.chave, "Content-Type": "application/json" },
    body: JSON.stringify({ id: BUCKET, name: BUCKET, public: false }),
  });
  if (!r.ok && r.status !== 409 && r.status !== 400) throw new Error(`Falha ao preparar o armazenamento (${r.status}).`);
  bucketGarantido = true;
}

/** Salva o arquivo e devolve a chave (caminho interno) para guardar em Documento.url. */
export async function salvarArquivo(chave: string, conteudo: ArrayBuffer, mimeType: string): Promise<string> {
  const s = supabase();
  if (!s) {
    const destino = path.join(PASTA_LOCAL, chave);
    await mkdir(path.dirname(destino), { recursive: true });
    await writeFile(destino, Buffer.from(conteudo));
    return `local:${chave}`;
  }
  await garantirBucket(s);
  const r = await fetch(`${s.url}/storage/v1/object/${BUCKET}/${encodeURI(chave)}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${s.chave}`, apikey: s.chave, "Content-Type": mimeType, "x-upsert": "false" },
    body: conteudo,
  });
  if (!r.ok) throw new Error(`Falha ao enviar o arquivo (${r.status}).`);
  return `supabase:${chave}`;
}

/** Para download: URL assinada (Supabase) ou o conteúdo (local). */
export async function abrirArquivo(ref: string): Promise<{ redirecionar: string } | { conteudo: Buffer }> {
  if (ref.startsWith("local:")) {
    const caminho = path.join(PASTA_LOCAL, ref.slice(6));
    if (!caminho.startsWith(PASTA_LOCAL)) throw new Error("Caminho inválido.");
    return { conteudo: await readFile(caminho) };
  }
  const s = supabase();
  if (!s || !ref.startsWith("supabase:")) throw new Error("Armazenamento indisponível.");
  const chave = ref.slice(9);
  const r = await fetch(`${s.url}/storage/v1/object/sign/${BUCKET}/${encodeURI(chave)}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${s.chave}`, apikey: s.chave, "Content-Type": "application/json" },
    body: JSON.stringify({ expiresIn: 300 }),
  });
  if (!r.ok) throw new Error(`Falha ao gerar o link do arquivo (${r.status}).`);
  const { signedURL } = (await r.json()) as { signedURL: string };
  return { redirecionar: `${s.url}/storage/v1${signedURL}` };
}

export async function apagarArquivo(ref: string) {
  if (ref.startsWith("local:")) {
    await rm(path.join(PASTA_LOCAL, ref.slice(6)), { force: true });
    return;
  }
  const s = supabase();
  if (!s || !ref.startsWith("supabase:")) return;
  await fetch(`${s.url}/storage/v1/object/${BUCKET}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${s.chave}`, apikey: s.chave, "Content-Type": "application/json" },
    body: JSON.stringify({ prefixes: [ref.slice(9)] }),
  });
}

/** Nome de arquivo seguro para usar na chave. */
export function nomeSeguro(nome: string) {
  const base = nome.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/-+/g, "-");
  return base.slice(-80) || "arquivo";
}
