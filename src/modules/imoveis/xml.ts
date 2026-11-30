function escXml(v: string | number | null | undefined): string {
  const s = v === null || v === undefined ? "" : String(v);
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export type ImovelXmlItem = {
  codigo: string;
  titulo: string;
  tipo: string;
  finalidade: "VENDA" | "LOCACAO" | "AMBOS";
  valorVenda: number | null;
  valorLocacao: number | null;
  condominio: number | null;
  iptu: number | null;
  areaUtil: number | null;
  quartos: number;
  suites: number;
  banheiros: number;
  vagas: number;
  cep: string | null;
  endereco: string | null;
  bairro: string;
  cidade: string;
  uf: string;
  descricao: string | null;
  fotoCapaUrl: string | null;
};

/** Gera feed XML no padrão VRSync (compatível com ZAP Imóveis, VivaReal e OLX). */
export function gerarXmlPortais(nomeEmpresa: string, imoveis: ImovelXmlItem[]): string {
  const listings = imoveis
    .map((im) => {
      const txType = im.finalidade === "LOCACAO" ? "For Rent" : im.finalidade === "AMBOS" ? "Sale/Rent" : "For Sale";
      return `    <Listing>
      <ListingID>${escXml(im.codigo)}</ListingID>
      <Title><![CDATA[${im.titulo}]]></Title>
      <TransactionType>${txType}</TransactionType>
      <Details>
        <PropertyType>${escXml(im.tipo)}</PropertyType>
        <Description><![CDATA[${im.descricao ?? im.titulo}]]></Description>
        ${im.valorVenda ? `<ListPrice currency="BRL">${Math.round(im.valorVenda)}</ListPrice>` : ""}
        ${im.valorLocacao ? `<RentalPrice currency="BRL" period="Monthly">${Math.round(im.valorLocacao)}</RentalPrice>` : ""}
        ${im.condominio ? `<PropertyAdministrationFee currency="BRL">${Math.round(im.condominio)}</PropertyAdministrationFee>` : ""}
        ${im.iptu ? `<YearlyTax currency="BRL">${Math.round(im.iptu)}</YearlyTax>` : ""}
        ${im.areaUtil ? `<LivingArea unit="square metres">${Math.round(im.areaUtil)}</LivingArea>` : ""}
        <Bedrooms>${im.quartos}</Bedrooms>
        <Suites>${im.suites}</Suites>
        <Bathrooms>${im.banheiros}</Bathrooms>
        <Garage type="Parking Space">${im.vagas}</Garage>
      </Details>
      <Location>
        <Country abbreviation="BR">Brasil</Country>
        <State abbreviation="${escXml(im.uf)}">${escXml(im.uf)}</State>
        <City>${escXml(im.cidade)}</City>
        <Neighborhood>${escXml(im.bairro)}</Neighborhood>
        ${im.endereco ? `<Address>${escXml(im.endereco)}</Address>` : ""}
        ${im.cep ? `<PostalCode>${escXml(im.cep)}</PostalCode>` : ""}
      </Location>
      ${im.fotoCapaUrl ? `<Media><Item medium="image" primary="true">${escXml(im.fotoCapaUrl)}</Item></Media>` : ""}
    </Listing>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<ListingDataFeed xmlns="http://www.vivareal.com/schemas/1.0/VRSync">
  <Header>
    <Provider>${escXml(nomeEmpresa)}</Provider>
    <PublishDate>${new Date().toISOString()}</PublishDate>
  </Header>
  <Listings>
${listings}
  </Listings>
</ListingDataFeed>`;
}
