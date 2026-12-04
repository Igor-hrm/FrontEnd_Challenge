import { expect, test } from '@playwright/test';

test('detail supports direct access, editions, quantity and cart', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Ver detalhes de Emerald Ape #042' }).first().click();
  await expect(page).toHaveURL(/\/mercado\/nfts\/emerald-ape-042/);
  const desktopNav = page.getByRole('navigation', { name: 'Navegação principal' });
  if (await desktopNav.isVisible()) {
    await expect(desktopNav.getByRole('link', { name: 'Mercado' })).toHaveAttribute('data-active', 'true');
  }
  await expect(page.getByRole('heading', { name: 'Emerald Ape #042', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Ver imagem 3' }).click();
  await expect(page.getByRole('button', { name: 'Ver imagem 3' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: '1/50', exact: true }).click();
  await expect(page.getByText('1.49 ETH', { exact: true }).filter({ visible: true })).toBeVisible();
  await page.getByRole('button', { name: 'Aumentar quantidade' }).click();
  await expect(page.getByRole('button', { name: 'Aumentar quantidade' })).toBeDisabled();
  await page.getByRole('button', { name: /Comprar/ }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Fechar carrinho' }).click();
  await page.screenshot({ path: `test-results/detail-${test.info().project.name}.png`, fullPage: true });
  await page.goto('/nfts/inexistente');
  await expect(page).toHaveURL(/\/mercado\/nfts\/inexistente/);
  await expect(page.getByRole('heading', { name: 'NFT não encontrado' })).toBeVisible();
});
