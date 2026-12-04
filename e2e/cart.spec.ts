import { expect, test, type Page } from '@playwright/test';

async function addFirstNftToCart(page: Page) {
  await page.goto('/nfts/emerald-ape-042');
  await page.getByRole('button', { name: /Comprar/ }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Fechar carrinho' }).click();
}

test('cart quantity, coupon, summary, persistence, and empty state work', async ({ page }) => {
  await addFirstNftToCart(page);
  await page.goto('/');
  await page.getByRole('link', { name: 'Carrinho de compras, 1 item' }).click();

  if (await page.evaluate(() => window.innerWidth < 768)) {
    // The Figma mobile frame is 414 × 896; use that viewport for its geometry check.
    await page.setViewportSize({ width: 414, height: 896 });
  }

  if (await page.evaluate(() => window.matchMedia('(min-width: 1024px)').matches)) {
    await expect(page.getByText('NFTs', { exact: true })).toBeVisible();
  } else {
    await expect(page.getByRole('heading', { name: 'Carrinho de NFTs' })).toBeVisible();
  }
  await expect(page.locator('main li:visible').filter({ hasText: 'Emerald Ape #042' }).first()).toBeVisible();
  const quantity = page.locator('[aria-label="Quantidade de Emerald Ape #042"]:visible span[aria-live="polite"]').first();
  await expect(quantity).toHaveText('1');

  if (await page.evaluate(() => window.innerWidth >= 1280)) {
    const breadcrumb = page.getByRole('navigation', { name: 'Navegação estrutural' });
    await expect(breadcrumb).toBeVisible();
    await expect(breadcrumb).toContainText('Início');
    await expect(breadcrumb).toContainText('Mercado');
    await expect(breadcrumb).toContainText('Carrinho');
    await expect(page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Mercado' })).toHaveAttribute('data-active', 'true');
    const table = await page.locator('main section[aria-label="Itens do carrinho"]').boundingBox();
    const summary = await page.locator('main aside[aria-labelledby="cart-summary-title"]').boundingBox();
    expect(table?.width).toBe(782);
    expect(summary?.width).toBe(332);
    expect(summary!.x - (table!.x + table!.width)).toBe(86);
    const firstRow = page.locator('main section[aria-label="Itens do carrinho"] li:visible').filter({ hasText: 'Emerald Ape #042' }).first();
    await expect(firstRow.locator('span.whitespace-nowrap')).toHaveCSS('white-space', 'nowrap');
    await expect(firstRow.getByRole('button', { name: 'Remover Emerald Ape #042 do carrinho' }).locator('img')).toHaveAttribute('src', '/icons/cart-delete.svg');
    const itemInfo = firstRow.locator('a.group p');
    const itemName = await itemInfo.nth(0).boundingBox();
    const tokenId = await itemInfo.nth(1).boundingBox();
    expect(tokenId!.y - (itemName!.y + itemName!.height)).toBeGreaterThanOrEqual(3);
    const row = await firstRow.boundingBox();
    expect(row?.height).toBe(70);
  } else if (await page.evaluate(() => window.innerWidth === 414)) {
    const aside = page.locator('main aside[aria-labelledby="cart-summary-title"]');
    const panel = await aside.boundingBox();
    expect(panel?.height).toBeGreaterThanOrEqual(340);
    expect(panel?.height).toBeLessThanOrEqual(343);
    expect(panel?.y).toBeGreaterThanOrEqual(553);
    expect(panel?.y).toBeLessThanOrEqual(556);
    const row = await page.locator('main li:visible').filter({ hasText: 'Emerald Ape #042' }).first().boundingBox();
    expect(row?.height).toBe(100);
  }

  if (await page.evaluate(() => window.innerWidth >= 1024)) {
    await expect(page.getByRole('link', { name: /Ver detalhes de/ }).first()).toBeVisible();
  }
  await page.screenshot({ path: `test-results/cart-${test.info().project.name}.png`, fullPage: true });

  await page.getByRole('button', { name: 'Aumentar quantidade de Emerald Ape #042' }).click();
  await expect(quantity).toHaveText('2');
  await expect(page.getByText('2.396 ETH', { exact: true })).toBeVisible();

  await page.getByRole('textbox', { name: 'Código promocional' }).fill('INVALIDO');
  await page.getByRole('button', { name: 'Aplicar' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Código promocional inválido.' })).toBeVisible();

  await page.getByRole('textbox', { name: 'Código promocional' }).fill('KURIO10');
  await page.getByRole('button', { name: 'Aplicar' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Cupom KURIO10 aplicado' })).toBeVisible();
  await expect(page.getByText('2.158 ETH', { exact: true })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Código promocional' })).toHaveValue('KURIO10');
  await expect(page.getByText('2.158 ETH', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Remover', exact: true }).click();

  await page.getByRole('link', { name: 'Conectar e finalizar' }).click();
  await expect(page).toHaveURL(/\/entrar\?retorno=%2Fpagamento/);
  await page.getByRole('button', { name: 'Entrar como Aurora' }).click();
  await expect(page.getByRole('heading', { name: 'Pagamento' })).toBeVisible();
  await page.goto('/carrinho');
  await expect(page.locator('main li:visible').filter({ hasText: 'Emerald Ape #042' }).first()).toBeVisible();

  await page.getByRole('button', { name: 'Diminuir quantidade de Emerald Ape #042' }).click();
  await expect(quantity).toHaveText('1');
  await page.getByRole('button', { name: 'Diminuir quantidade de Emerald Ape #042' }).click();
  await expect(page.getByRole('heading', { name: 'Seu carrinho está vazio' })).toBeVisible();
});
