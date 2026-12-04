import { expect, test } from '@playwright/test';

test('shows catalog skeletons while pages, filters, and search load', async ({ page }) => {
  await page.goto('/');

  const catalogSkeleton = page.locator('#catalogo [role="status"] [data-slot="skeleton"]').first();
  await expect(catalogSkeleton).toBeVisible();
  await expect(page.getByRole('link', { name: /Ver detalhes de/ }).first()).toBeVisible();

  const saleCard = page.locator('article').filter({ hasText: 'Neon Vessel #552' });
  await expect(saleCard.getByText('1.99 ETH', { exact: true })).toBeVisible();
  await expect(saleCard.getByText('2.29 ETH', { exact: true })).toHaveCSS('text-decoration-line', 'line-through');
  await expect(saleCard.getByText('5 disponíveis')).toHaveCount(0);

  if (await page.evaluate(() => window.matchMedia('(hover: hover)').matches)) {
    const artwork = saleCard.locator('img');
    await artwork.hover();
    await expect(artwork).toHaveCSS('transform', 'matrix(1.05, 0, 0, 1.05, 0, 0)');

    const detailsAction = saleCard.locator('a[title="Ver detalhes"]');
    await detailsAction.hover();
    await expect(detailsAction.locator('svg')).toHaveCSS('transform', 'matrix(1.05, 0, 0, 1.05, 0, 0)');
  }

  await page.getByRole('link', { name: 'Página 2' }).click();
  await expect(catalogSkeleton).toBeVisible();
  await expect(page.getByRole('link', { name: /Ver detalhes de/ }).first()).toBeVisible();

  const filtersToggle = page.getByRole('button', { name: 'Filtros' });
  if (await filtersToggle.isVisible()) await filtersToggle.click();
  await page.getByRole('button', { name: /Arte digital/ }).click();

  await expect(catalogSkeleton).toBeVisible();
  await expect(page.getByRole('link', { name: /Ver detalhes de/ }).first()).toBeVisible();

  const closeFilters = page.getByRole('button', { name: 'Fechar filtros' });
  if (await closeFilters.isVisible()) await closeFilters.click();

  const mobileSearch = page.getByRole('searchbox', { name: 'Buscar coleções' });
  if (await mobileSearch.isVisible()) {
    await mobileSearch.fill('Neon Vessel');
    await mobileSearch.press('Enter');
  } else {
    await page.locator('summary[aria-label="Abrir busca"]').click();
    await page.getByRole('searchbox', { name: 'Buscar NFTs' }).fill('Neon Vessel');
    await page.getByRole('button', { name: 'Buscar', exact: true }).click();
  }

  await expect(catalogSkeleton).toBeVisible();
  await expect(page.getByRole('link', { name: /Ver detalhes de Neon Vessel/ }).first()).toBeVisible();
});
