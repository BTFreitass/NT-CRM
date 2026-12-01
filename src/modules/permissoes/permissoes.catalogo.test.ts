import { describe, expect, it } from "vitest";
import {
  filtrarPermissoesPermitidas,
  permissoesDisponiveisParaEscopo,
  usuarioTemPermissao,
} from "./permissoes.catalogo";

describe("permissoes.catalogo — Grupos de Permissões", () => {
  it("impede que CORRESPONDENTE conceda permissões fora do escopo bancário", () => {
    const filtradas = filtrarPermissoesPermitidas("CORRESPONDENTE", [
      "precadastro.aprovar",
      "repasse.gerenciar",
      "comissoes.pagar",
      "leads.importar_csv",
    ]);
    expect(filtradas).toEqual(["precadastro.aprovar", "repasse.gerenciar"]);
  });

  it("impede que IMOBILIARIA conceda permissões exclusivas do GESTOR", () => {
    const filtradas = filtrarPermissoesPermitidas("IMOBILIARIA", [
      "leads.transferir",
      "metas.gerenciar",
      "comissoes.pagar",
      "disponibilidade.bloquear",
    ]);
    expect(filtradas).toEqual(["leads.transferir", "metas.gerenciar"]);
  });

  it("permite ao GESTOR acessar todo o catálogo e verifica permissão efetiva", () => {
    const todasGestor = permissoesDisponiveisParaEscopo("GESTOR");
    expect(todasGestor.length).toBeGreaterThanOrEqual(15);
    expect(usuarioTemPermissao(new Set(["leads.transferir"]), "leads.transferir")).toBe(true);
    expect(usuarioTemPermissao(new Set(["leads.transferir"]), "comissoes.pagar")).toBe(false);
  });
});
