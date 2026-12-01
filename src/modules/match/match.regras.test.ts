import { describe, expect, it } from "vitest";
import {
  calcularParcelaEstimada,
  calcularValorMaximoPorRenda,
  ranquearMatchImoveis,
  type CandidatoImovelMatch,
} from "./match.regras";

describe("match.regras — Radar de Oportunidades", () => {
  it("calcula parcela mensal e teto de imóvel compatíveis com 30% da renda", () => {
    const renda = 10_000;
    const valorMax = calcularValorMaximoPorRenda(renda);
    expect(valorMax).toBeGreaterThan(400_000);
    expect(valorMax).toBeLessThan(500_000);

    const parcela = calcularParcelaEstimada(valorMax);
    expect(parcela).toBeGreaterThanOrEqual(2990);
    expect(parcela).toBeLessThanOrEqual(3010);
  });

  it("prioriza imóveis dentro da renda e no mesmo empreendimento/cidade", () => {
    const candidatos: CandidatoImovelMatch[] = [
      {
        id: "alto",
        tipo: "AVULSO",
        titulo: "Cobertura Luxo",
        subtitulo: "Jardins",
        valor: 1_400_000,
        cidade: "São Paulo",
        bairro: "Jardins",
      },
      {
        id: "ideal",
        tipo: "LANCAMENTO",
        titulo: "Residencial Solar · Un. 302",
        subtitulo: "Torre A · 2q",
        valor: 340_000,
        empreendimentoId: "emp-1",
        cidade: "Aracaju",
        bairro: "Jardins",
      },
      {
        id: "medio",
        tipo: "AVULSO",
        titulo: "Apto 2q Atalaia",
        subtitulo: "Atalaia",
        valor: 390_000,
        cidade: "Aracaju",
        bairro: "Atalaia",
      },
    ];

    const res = ranquearMatchImoveis(
      {
        rendaFamiliar: 10_000,
        empreendimentoId: "emp-1",
        cidade: "Aracaju",
        bairro: "Jardins",
      },
      candidatos,
    );

    expect(res[0].id).toBe("ideal");
    expect(res[0].scoreMatch).toBe(100);
    expect(res[1].id).toBe("medio");
    expect(res[2].id).toBe("alto");
    expect(res[2].scoreMatch).toBeLessThan(30);
  });

  it("funciona mesmo quando o lead ainda não informou renda familiar", () => {
    const res = ranquearMatchImoveis(
      { rendaFamiliar: null, cidade: "Aracaju" },
      [
        { id: "1", tipo: "AVULSO", titulo: "Casa", subtitulo: "Centro", valor: 300_000, cidade: "Aracaju" },
        { id: "2", tipo: "AVULSO", titulo: "Apto", subtitulo: "Sul", valor: 250_000, cidade: "Salvador" },
      ],
    );
    expect(res).toHaveLength(2);
    expect(res[0].id).toBe("1");
    expect(res[0].comprometimentoRenda).toBeNull();
  });
});
