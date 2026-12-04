import { describe, expect, it } from "vitest";
import { simularConsorcioVirtus } from "./calculadora-consorcio";

describe("simularConsorcioVirtus (fórmulas da planilha real)", () => {
  it("calcula taxa total, valor total com taxas, seguro 0,061% e embutido 25% exatamente como a planilha", () => {
    const r = simularConsorcioVirtus({
      valorCarta: 60_000,
      taxaAdmPct: 18.5,
      taxaAdesaoPct: 0.5,
      modoAdesao: "PRIMEIRA",
      fundoReservaPct: 3,
      seguroMensalPct: 0.061,
      assembleiasRealizadas: 60,
      prazoRestante: 60,
      reducaoParcelaPct: 50,
      embutidoPct: 25,
      lanceLivreProprio: 15_000,
      mesContemplacao: 6,
    });

    expect(r.taxaTotalPct).toBe(22);
    expect(r.totalTaxasReais).toBe(13_200);
    expect(r.valorTotalComTaxas).toBe(73_200);
    expect(r.seguroMensalReais).toBeCloseTo(44.65, 2);
    expect(r.embutidoValor).toBe(15_000);
    expect(r.creditoLiberado).toBe(45_000);
    expect(r.adesaoReais).toBe(300);
    expect(r.cenarios).toHaveLength(5);
    expect(r.cenarios[0].chave).toBe("SORTEIO");
    expect(r.cenarios[1].lanceProprio).toBe(0);
    expect(r.cenarios[1].lanceEmbutido).toBe(15_000);
    expect(r.cenarios[2].lanceTotal).toBe(30_000);
  });

  it("calcula adesão diluída da 1ª à 12ª parcela corretamente", () => {
    const r = simularConsorcioVirtus({
      valorCarta: 130_000,
      taxaAdmPct: 24.8,
      taxaAdesaoPct: 1.2,
      modoAdesao: "DILUIDA_12",
      fundoReservaPct: 2,
      seguroMensalPct: 0.061,
      assembleiasRealizadas: 0,
      prazoRestante: 200,
      reducaoParcelaPct: 50,
      embutidoPct: 25,
      lanceLivreProprio: 32_500,
      mesContemplacao: 6,
    });

    expect(r.taxaTotalPct).toBe(28);
    expect(r.valorTotalComTaxas).toBe(166_400);
    expect(r.seguroMensalReais).toBeCloseTo(101.5, 2);
    expect(r.adesaoReais).toBe(1_560);
    expect(r.primeiraParcelaSemSeguro - r.parcelaBaseSemSeguro).toBeCloseTo(130, 1);
  });
});
