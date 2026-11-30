import { expect, test } from "@playwright/test";
import { entrar } from "./helpers";

test("correspondente vê a fila e conversa no pré-cadastro", async ({ page }) => {
  await entrar(page, "correspondente@ntcrm.com.br");
  await expect(page.getByText("Fila de análise")).toBeVisible();
  await page.getByRole("link", { name: /Nelson Araújo Filho/ }).first().click();
  await page.getByRole("tab", { name: /Mensagens/ }).click();
  const texto = `Falta o extrato do FGTS ${Date.now().toString().slice(-5)}`;
  await page.getByLabel("Mensagem", { exact: true }).fill(texto);
  await page.getByRole("button", { name: "Enviar mensagem" }).click();
  await expect(page.getByText(texto)).toBeVisible();
});

test("gestor paga comissões em lote", async ({ page }) => {
  await entrar(page, "gestor@ntcrm.com.br");
  await page.getByRole("button", { name: /Gestor/ }).click();
  await page.waitForURL(/\/gestor$/);
  await page.goto("/gestor/comissoes?status=abertas");
  const antes = (await page.getByTestId("comissoes-A receber").textContent())!;
  const linha = page.getByRole("checkbox", { name: /^Selecionar (?!todas)/ }).first();
  await expect(async () => {
    await linha.click();
    await expect(page.getByText(/selecionada\(s\)/)).toBeVisible({ timeout: 1000 });
  }).toPass();
  await page.getByRole("button", { name: "Pagar selecionadas" }).click();
  await page.getByLabel("Descrição do lote").fill("Lote E2E");
  await page.getByRole("button", { name: "Confirmar pagamento" }).click();
  await expect(page.getByText(/comissão\(ões\) pagas/)).toBeVisible();
  await expect(page.getByTestId("comissoes-A receber")).not.toHaveText(antes);
});
