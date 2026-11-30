import { expect, test, type Page } from "@playwright/test";
import { contas } from "../scripts/fixtures";

async function entrar(page: Page, conta: { email: string; senha: string }) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(conta.email);
  await page.getByLabel("Senha").fill(conta.senha);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL("/imoveis");
}

test("duas sessões simultâneas veem apenas os imóveis da imobiliária vinculada", async ({ browser }) => {
  const ipe = await browser.newContext();
  const horizonte = await browser.newContext();
  try {
    const primeira = await ipe.newPage();
    const segunda = await horizonte.newPage();
    await Promise.all([entrar(primeira, contas.ipe), entrar(segunda, contas.horizonte)]);

    await expect(primeira.getByText(contas.ipe.imobiliaria.nome, { exact: true })).toBeVisible();
    await expect(segunda.getByText(contas.horizonte.imobiliaria.nome, { exact: true })).toBeVisible();
    await expect(primeira.locator("summary strong")).toHaveText([...contas.ipe.imoveis]);
    await expect(segunda.locator("summary strong")).toHaveText([...contas.horizonte.imoveis]);

    await primeira.getByRole("button", { name: "Sair" }).click();
    await expect(primeira).toHaveURL("/login");
    await primeira.goto("/imoveis");
    await expect(primeira).toHaveURL("/login");
    await segunda.reload();
    await expect(segunda.locator("summary strong")).toHaveText([...contas.horizonte.imoveis]);
  } finally {
    await Promise.all([ipe.close(), horizonte.close()]);
  }
});

test("um visitante é enviado ao login ao abrir a lista diretamente", async ({ page }) => {
  await page.goto("/imoveis");
  await expect(page).toHaveURL("/login");
  await expect(page.getByRole("heading", { name: "Entrar no portal" })).toBeVisible();
  await expect(page.locator("summary")).toHaveCount(0);
});
