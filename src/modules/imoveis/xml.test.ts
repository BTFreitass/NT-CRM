import { describe, expect, it } from "vitest";
import { gerarXmlPortais } from "./xml";

describe("gerador XML VRSync (ZAP / VivaReal / OLX)", () => {
  it("gera XML válido com valores de venda, localização e escape", () => {
    const xml = gerarXmlPortais("NT Imóveis & Cia", [
      {
        codigo: "AP-101",
        titulo: "Apartamento 3 quartos frente mar",
        tipo: "Apartamento",
        finalidade: "VENDA",
        valorVenda: 650000,
        valorLocacao: null,
        condominio: 850,
        iptu: 1200,
        areaUtil: 112,
        quartos: 3,
        suites: 1,
        banheiros: 2,
        vagas: 2,
        cep: "49035000",
        endereco: "Av. Beira Mar",
        bairro: "Atalaia",
        cidade: "Aracaju",
        uf: "SE",
        descricao: "Excelente acabamento",
        fotoCapaUrl: "https://exemplo.com/foto.jpg",
      },
    ]);
    expect(xml).toContain("<Provider>NT Imóveis &amp; Cia</Provider>");
    expect(xml).toContain("<ListingID>AP-101</ListingID>");
    expect(xml).toContain('<ListPrice currency="BRL">650000</ListPrice>');
    expect(xml).toContain("<Neighborhood>Atalaia</Neighborhood>");
  });
});
