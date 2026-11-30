import { describe, expect, it } from "vitest";
import { parsearCsvLeads } from "./importacao.parser";

describe("parser de importação CSV de leads", () => {
  it("importa linhas válidas separadas por ponto e vírgula e aponta erros por linha", () => {
    const csv = [
      "Nome;Telefone;E-mail;CPF;Origem;Renda;Cidade;UF",
      "Ana Clara;(79) 99911-2233;ana@teste.com;123.456.789-01;Site;5.500,00;Aracaju;SE",
      "Sem Telefone;123;sem@teste.com;;;;;",
      "Carlos Lima;+55 11 98888-7766;; ;ZAP Imóveis;8000;São Paulo;sp",
    ].join("\n");

    const r = parsearCsvLeads(csv);
    expect(r.validos).toHaveLength(2);
    expect(r.erros).toHaveLength(1);
    expect(r.erros[0].linha).toBe(3);
    expect(r.validos[0].telefone).toBe("79999112233");
    expect(r.validos[0].rendaFamiliar).toBe(5500);
    expect(r.validos[1].telefone).toBe("11988887766");
    expect(r.validos[1].uf).toBe("SP");
  });

  it("rejeita CSV sem colunas obrigatórias nome e telefone", () => {
    const r = parsearCsvLeads("Email;Cidade\na@b.com;Aracaju");
    expect(r.validos).toHaveLength(0);
    expect(r.erros[0].motivo).toContain("nome");
  });
});
