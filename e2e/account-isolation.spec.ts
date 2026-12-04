import { expect, test, type Page } from '@playwright/test';

async function signInAsDemo(page: Page, name: 'Aurora' | 'Igor') {
  await page.getByRole('button', { name: `Entrar como ${name}` }).click();
  await expect(page).not.toHaveURL(/\/(entrar|cadastro)(\?|$)/);
}

test('keeps each demo account cart isolated across logout and login', async ({ page }) => {
  await page.goto('/entrar');
  await signInAsDemo(page, 'Aurora');
  await page.goto('/mercado/nfts/emerald-ape-042');
  await page.getByRole('button', { name: /Comprar/ }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Fechar carrinho' }).click();

  await page.goto('/entrar');
  await page.getByRole('button', { name: 'Sair desta conta' }).click();
  await signInAsDemo(page, 'Igor');
  await page.goto('/carrinho');
  await expect(page.getByRole('heading', { name: 'Seu carrinho está vazio' })).toBeVisible();

  await page.goto('/entrar');
  await page.getByRole('button', { name: 'Sair desta conta' }).click();
  await signInAsDemo(page, 'Aurora');
  await page.goto('/carrinho');
  await expect(page.locator('main li:visible').filter({ hasText: 'Emerald Ape #042' }).first()).toBeVisible();
  await expect(page.getByText('1.206 ETH', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText('1.206 ETH', { exact: true })).toBeVisible();
});
