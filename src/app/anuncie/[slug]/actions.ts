"use server";

import { cadastrarImovelProprietario } from "@/modules/vitrine/anuncie.service";

export async function enviarAnuncieAction(slug: string, formData: FormData) {
  const num = (k: string) => {
    const raw = String(formData.get(k) ?? "").trim();
    if (!raw) return undefined;
    return Number(raw.replace(/\./g, "").replace(",", ".")) || undefined;
  };

  return cadastrarImovelProprietario(slug, {
    titulo: String(formData.get("titulo") ?? ""),
    tipo: String(formData.get("tipo") ?? "Apartamento"),
    finalidade: (String(formData.get("finalidade") ?? "VENDA") as "VENDA" | "LOCACAO" | "AMBOS"),
    valorVenda: num("valorVenda"),
    valorLocacao: num("valorLocacao"),
    areaUtil: num("areaUtil"),
    quartos: Number(formData.get("quartos") ?? 0),
    banheiros: Number(formData.get("banheiros") ?? 1),
    vagas: Number(formData.get("vagas") ?? 0),
    bairro: String(formData.get("bairro") ?? ""),
    cidade: String(formData.get("cidade") ?? ""),
    uf: String(formData.get("uf") ?? ""),
    descricao: String(formData.get("descricao") ?? ""),
    proprietarioNome: String(formData.get("proprietarioNome") ?? ""),
    proprietarioTelefone: String(formData.get("proprietarioTelefone") ?? ""),
  });
}
