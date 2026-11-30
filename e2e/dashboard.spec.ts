import { expect, test } from "@playwright/test";
import { entrar } from "./helpers";

for (const email of ["corretor1@ntcrm.com.br", "imobiliaria@ntcrm.com.br"]) {
  test(`contadores do início batem com as listas filtradas (${email})`, async ({ page }) => {
    await entrar(page, email);
    const cards = page.getByLabel("Contadores de leads").getByRole("link");
    await expect(cards.first()).toBeVisible();
    const n = await cards.count();
    expect(n).toBeGreaterThanOrEqual(2);
    for (let i = 0; i < n; i++) {
      const card = page.getByLabel("Contadores de leads").getByRole("link").nth(i);
      await expect(card).toBeVisible();
      const valor = (await card.locator("[data-testid^=contador-]").textContent())!.trim();
      await card.click();
      await expect(page.getByTestId("total-registros")).toHaveText(new RegExp(`^${valor} registros?$`));
      await page.goBack();
    }
  });
}

test("calculadora PRICE no início do corretor", async ({ page }) => {
  await entrar(page, "corretor1@ntcrm.com.br");
  await page.getByLabel("Valor financiado").fill("100.000");
  await page.getByLabel("Taxa (% a.m.)").fill("1");
  await page.getByLabel("Prazo (meses)").fill("120");
  await expect(page.getByTestId("resultado-calculadora")).toHaveText(/1\.434,71/);
});
