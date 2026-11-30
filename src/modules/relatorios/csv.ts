function escaparCelula(v: unknown): string {
  const s = v === null || v === undefined ? "" : String(v);
  if (/[;"\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * Gera CSV compatível com Excel em pt-BR (UTF-8 com BOM e separador ponto e vírgula).
 */
export function gerarCsv(cabecalhos: string[], linhas: unknown[][]): string {
  const header = cabecalhos.map(escaparCelula).join(";");
  const body = linhas.map((linha) => linha.map(escaparCelula).join(";")).join("\r\n");
  return `\uFEFF${header}${body ? `\r\n${body}` : ""}\r\n`;
}
