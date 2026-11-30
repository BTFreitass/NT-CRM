/** Geração de contratos a partir de modelos. Funções puras. */

const UNIDADES = ["", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "quatorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"];
const DEZENAS = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"];
const CENTENAS = ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"];

function ate999(n: number): string {
  if (n === 0) return "";
  if (n === 100) return "cem";
  const c = Math.floor(n / 100);
  const resto = n % 100;
  const partes: string[] = [];
  if (c) partes.push(CENTENAS[c]);
  if (resto < 20) {
    if (resto) partes.push(UNIDADES[resto]);
  } else {
    const d = Math.floor(resto / 10);
    const u = resto % 10;
    partes.push(u ? `${DEZENAS[d]} e ${UNIDADES[u]}` : DEZENAS[d]);
  }
  return partes.join(" e ");
}

function inteiroPorExtenso(n: number): string {
  if (n === 0) return "zero";
  const grupos: { valor: number; sing: string; plur: string }[] = [
    { valor: Math.floor(n / 1_000_000_000) % 1000, sing: "bilhão", plur: "bilhões" },
    { valor: Math.floor(n / 1_000_000) % 1000, sing: "milhão", plur: "milhões" },
    { valor: Math.floor(n / 1000) % 1000, sing: "mil", plur: "mil" },
    { valor: n % 1000, sing: "", plur: "" },
  ];
  const partes = grupos
    .filter((g) => g.valor > 0)
    .map((g) => {
      if (g.sing === "mil") return g.valor === 1 ? "mil" : `${ate999(g.valor)} mil`;
      if (!g.sing) return ate999(g.valor);
      return `${ate999(g.valor)} ${g.valor === 1 ? g.sing : g.plur}`;
    });
  // "e" antes do último grupo quando ele é < 100 ou centena redonda
  if (partes.length > 1) {
    const ultimo = n % 1000;
    if (ultimo > 0 && (ultimo < 100 || ultimo % 100 === 0)) return `${partes.slice(0, -1).join(" ")} e ${partes.at(-1)}`;
  }
  return partes.join(" ");
}

/** Valor em reais por extenso: 1234.5 → "mil duzentos e trinta e quatro reais e cinquenta centavos". */
export function valorPorExtenso(valor: number): string {
  const centavosTotal = Math.round(Math.abs(valor) * 100);
  const reais = Math.floor(centavosTotal / 100);
  const centavos = centavosTotal % 100;
  const partes: string[] = [];
  if (reais) {
    const ext = inteiroPorExtenso(reais);
    const de = reais % 1_000_000 === 0 ? " de" : "";
    partes.push(`${ext}${de} ${reais === 1 ? "real" : "reais"}`);
  }
  if (centavos) partes.push(`${inteiroPorExtenso(centavos)} ${centavos === 1 ? "centavo" : "centavos"}`);
  return partes.length ? partes.join(" e ") : "zero reais";
}

/** Substitui {{chave}} pelos valores. Chaves desconhecidas ficam como [chave] para o usuário perceber. */
export function renderizarModelo(modelo: string, variaveis: Record<string, string>): string {
  return modelo.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, chave: string) => (chave in variaveis ? variaveis[chave] : `[${chave}]`));
}

export function variaveisUsadas(modelo: string): string[] {
  return [...new Set([...modelo.matchAll(/\{\{\s*([\w.]+)\s*\}\}/g)].map((m) => m[1]))];
}

const escapar = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Converte o texto do contrato (Markdown simples: #, ##, **negrito**, listas com "-", parágrafos)
 * em HTML seguro. O texto é escapado antes da formatação.
 */
export function textoParaHtml(texto: string): string {
  const linhas = escapar(texto).split(/\r?\n/);
  const html: string[] = [];
  let lista = false;
  let paragrafo: string[] = [];
  const fecharParagrafo = () => {
    if (paragrafo.length) html.push(`<p>${paragrafo.join("<br/>")}</p>`);
    paragrafo = [];
  };
  const inline = (s: string) => s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/_(.+?)_/g, "<em>$1</em>");
  for (const linha of linhas) {
    const l = linha.trimEnd();
    if (/^-\s+/.test(l)) {
      fecharParagrafo();
      if (!lista) html.push("<ul>");
      lista = true;
      html.push(`<li>${inline(l.replace(/^-\s+/, ""))}</li>`);
      continue;
    }
    if (lista) {
      html.push("</ul>");
      lista = false;
    }
    if (/^#{1,3}\s+/.test(l)) {
      fecharParagrafo();
      const nivel = l.match(/^#+/)![0].length;
      html.push(`<h${nivel}>${inline(l.replace(/^#+\s+/, ""))}</h${nivel}>`);
    } else if (l.trim() === "") fecharParagrafo();
    else paragrafo.push(inline(l));
  }
  if (lista) html.push("</ul>");
  fecharParagrafo();
  return html.join("\n");
}

export const VARIAVEIS_DISPONIVEIS: Record<string, string> = {
  "cliente.nome": "Nome do comprador",
  "cliente.cpf": "CPF do comprador",
  "cliente.estadoCivil": "Estado civil",
  "cliente.profissao": "Profissão",
  "cliente.endereco": "Endereço completo",
  "cliente.telefone": "Telefone",
  "cliente.email": "E-mail",
  associados: "Lista de cônjuge/compositores/co-compradores",
  "empreendimento.nome": "Empreendimento",
  "empreendimento.cidade": "Cidade",
  "empreendimento.uf": "UF",
  "empreendimento.endereco": "Endereço do empreendimento",
  "empreendimento.entrega": "Previsão de entrega",
  "unidade.numero": "Número da unidade",
  "unidade.bloco": "Bloco/quadra",
  "unidade.etapa": "Etapa",
  "unidade.tipologia": "Tipologia",
  "unidade.areaPrivativa": "Área privativa (m²)",
  "unidade.areaTotal": "Área total (m²)",
  "reserva.valorTotal": "Valor total (R$)",
  "reserva.valorTotalExtenso": "Valor total por extenso",
  "reserva.valorTabela": "Valor de tabela",
  "reserva.validade": "Validade da reserva",
  "reserva.tabela": "Nome da tabela de preço",
  "reserva.indexador": "Índice de correção",
  condicao: "Condição de pagamento (lista por série)",
  "corretor.nome": "Corretor",
  "corretor.creci": "CRECI do corretor",
  "imobiliaria.nome": "Imobiliária",
  hoje: "Data de hoje por extenso",
};
