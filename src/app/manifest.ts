import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NT CRM — CRM Imobiliário",
    short_name: "NT CRM",
    description: "CRM imobiliário completo: leads, vendas, crédito, comissões, PDV e pós-venda.",
    start_url: "/login",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#e3261c",
    lang: "pt-BR",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
