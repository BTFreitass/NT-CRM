import { describe, expect, it } from "vitest";
import { gerarCsv } from "./csv";

describe("exportador CSV", () => {
  it("gera CSV com BOM UTF-8, separador ponto e vírgula e escape de aspas", () => {
    const csv = gerarCsv(
      ["Nome", "Observação", "Valor"],
      [
        ["Maria Silva", 'Unidade "101"; Torre A', 250000],
        ["João", null, 0],
      ],
    );
    expect(csv.startsWith("\uFEFFNome;Observação;Valor\r\n")).toBe(true);
    expect(csv).toContain('Maria Silva;"Unidade ""101""; Torre A";250000');
    expect(csv).toContain("João;;0");
  });
});
