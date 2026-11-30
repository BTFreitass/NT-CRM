import { describe, expect, it } from "vitest";
import { renderizarModelo, textoParaHtml, valorPorExtenso, variaveisUsadas } from "./contratos.render";

describe("valorPorExtenso", () => {
  it.each([
    [1, "um real"],
    [0.5, "cinquenta centavos"],
    [100, "cem reais"],
    [101, "cento e um reais"],
    [1000, "mil reais"],
    [1001, "mil e um reais"],
    [1100, "mil e cem reais"],
    [1234.56, "mil duzentos e trinta e quatro reais e cinquenta e seis centavos"],
    [239900, "duzentos e trinta e nove mil e novecentos reais"],
    [1000000, "um milhão de reais"],
    [2500000.01, "dois milhões quinhentos mil reais e um centavo"],
  ])("%d → %s", (v, esperado) => expect(valorPorExtenso(v)).toBe(esperado));
});

describe("modelo", () => {
  it("substitui variáveis e marca as desconhecidas", () => {
    expect(renderizarModelo("Olá {{cliente.nome}}, {{ x.y }}", { "cliente.nome": "Ana" })).toBe("Olá Ana, [x.y]");
    expect(variaveisUsadas("{{a}} {{b}} {{a}}")).toEqual(["a", "b"]);
  });
  it("gera HTML seguro com títulos, negrito e listas", () => {
    const html = textoParaHtml("# Título\n**Valor:** R$ 1\n<script>x</script>\n\n- item 1\n- item 2");
    expect(html).toContain("<h1>Título</h1>");
    expect(html).toContain("<strong>Valor:</strong>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<script>");
    expect(html).toContain("<ul>\n<li>item 1</li>");
    expect(textoParaHtml("______________")).toBe("<p>______________</p>");
  });
});
