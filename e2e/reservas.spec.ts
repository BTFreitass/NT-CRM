import { expect, test } from "@playwright/test";
import { entrar } from "./helpers";

test("corretor reserva uma unidade disponível pelo espelho e o gestor aprova", async ({ page, browser }) => {
  await entrar(page, "corretor1@ntcrm.com.br");
  await page.goto("/corretor/disponibilidade?situacao=DISPONIVEL");
  const primeira = page.locator('[data-situacao="DISPONIVEL"]').first();
  const numero = (await primeira.locator("span").first().textContent())!.trim();
  await primeira.click();
  await expect(page.getByTestId("preco-unidade")).toContainText("R$");
  await page.getByRole("link", { name: "Iniciar reserva" }).click();

  // Passo 1: cliente de um lead
  await page.getByLabel("Buscar lead").fill("Isabela");
  await page.getByRole("button", { name: /Isabela Prado/ }).click();
  await page.getByRole("button", { name: "Avançar" }).click();
  // Passo 2: sem associados
  await page.getByRole("button", { name: "Avançar" }).click();
  // Passo 3: condição padrão da tabela
  await expect(page.getByText("Soma: 100%")).toBeVisible();
  await page.getByRole("button", { name: "Avançar" }).click();
  // Passo 4: confirmar
  await page.getByRole("button", { name: "Confirmar reserva" }).click();
  await expect(page.getByRole("heading", { name: new RegExp(`Unidade ${numero}`) })).toBeVisible();
  await expect(page.getByText("Aguardando aprovação").first()).toBeVisible();
  const url = page.url();
  const id = url.split("/").pop()!;

  // Gestor aprova
  const ctx = await browser.newContext();
  const g = await ctx.newPage();
  await entrar(g, "gestor@ntcrm.com.br");
  await g.getByRole("button", { name: /Gestor/ }).click();
  await g.waitForURL(/\/gestor$/);
  await g.goto(`/gestor/reservas/${id}`);
  await g.getByRole("button", { name: "Aprovar reserva" }).click();
  await expect(g.getByText("Aprovada", { exact: true }).first()).toBeVisible();
  await ctx.close();

  // Corretor vê a unidade "em processo" no espelho
  await page.goto("/corretor/disponibilidade?situacao=EM_PROCESSO");
  await expect(page.getByRole("button", { name: `Unidade ${numero}, Em processo` }).first()).toBeVisible();
});
