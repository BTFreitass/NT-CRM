import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const ALFABETO_BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32Encode(buf: Buffer): string {
  let bits = 0;
  let valor = 0;
  let saida = "";
  for (const byte of buf) {
    valor = (valor << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      saida += ALFABETO_BASE32[(valor >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    saida += ALFABETO_BASE32[(valor << (5 - bits)) & 31];
  }
  return saida;
}

export function base32Decode(str: string): Buffer {
  const limpo = str.toUpperCase().replace(/=+$/, "").replace(/\s+/g, "");
  let bits = 0;
  let valor = 0;
  const bytes: number[] = [];
  for (const ch of limpo) {
    const idx = ALFABETO_BASE32.indexOf(ch);
    if (idx === -1) throw new Error("Segredo Base32 inválido.");
    valor = (valor << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((valor >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

/** Gera um segredo TOTP aleatório em Base32 (160 bits, padrão RFC 6238). */
export function gerarSegredoTotp(): string {
  return base32Encode(randomBytes(20));
}

/** Calcula o código TOTP de 6 dígitos para o instante informado (RFC 6238, SHA-1, 30s). */
export function gerarCodigoTotp(segredoBase32: string, agoraMs = Date.now(), periodoSeg = 30): string {
  const chave = base32Decode(segredoBase32);
  const contador = Math.floor(agoraMs / 1000 / periodoSeg);
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(contador));
  const hmac = createHmac("sha1", chave).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binario =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(binario % 1_000_000).padStart(6, "0");
}

/** Verifica um código de 6 dígitos com tolerância de ±1 janela (30s). */
export function verificarCodigoTotp(segredoBase32: string, codigo: string, agoraMs = Date.now(), janela = 1): boolean {
  const limpo = codigo.replace(/\D/g, "");
  if (limpo.length !== 6) return false;
  const bufEntrada = Buffer.from(limpo);
  for (let delta = -janela; delta <= janela; delta++) {
    const esperado = gerarCodigoTotp(segredoBase32, agoraMs + delta * 30_000);
    if (timingSafeEqual(bufEntrada, Buffer.from(esperado))) return true;
  }
  return false;
}

export function montarOtpAuthUri(email: string, segredoBase32: string, emissor = "NT CRM"): string {
  const label = encodeURIComponent(`${emissor}:${email}`);
  const issuer = encodeURIComponent(emissor);
  return `otpauth://totp/${label}?secret=${segredoBase32}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;
}

export function hashCodigoBackup(codigo: string): string {
  return createHash("sha256").update(codigo.trim().toUpperCase().replace(/[^A-Z0-9]/g, "")).digest("hex");
}

export function gerarCodigosBackup(qtd = 8): { codigos: string[]; hashes: string[] } {
  const codigos: string[] = [];
  const hashes: string[] = [];
  for (let i = 0; i < qtd; i++) {
    const raw = randomBytes(4).toString("hex").toUpperCase();
    const formatado = `${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
    codigos.push(formatado);
    hashes.push(hashCodigoBackup(formatado));
  }
  return { codigos, hashes };
}
