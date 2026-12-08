import { expect, test } from '@playwright/test';

test.describe('search', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('app-listing-card').first()).toBeVisible();
  });

  test('lists seeded properties with pagination', async ({ page }) => {
    await expect(page.locator('p', { hasText: /\d+ properties/ })).toBeVisible();
    await expect(page.getByText('Page 1 of')).toBeVisible();

    await page.getByRole('button', { name: 'Next' }).click();

    await expect(page.getByText('Page 2 of')).toBeVisible();
  });

  test('filters by property type and listing type', async ({ page }) => {
    await page.getByRole('button', { name: 'Industrial' }).click();
    await page.locator('select[formcontrolname="listingType"]').selectOption('sale');

    const cards = page.locator('app-listing-card');
    await expect(cards.first()).toContainText('Industrial');
    for (const card of await cards.all()) {
      await expect(card).toContainText('Industrial');
      await expect(card).toContainText('For sale');
    }
  });

  test('shows an empty state when nothing matches', async ({ page }) => {
    await page.getByPlaceholder('Search by city, address or keyword').fill('zzz-no-such-place');

    await expect(page.getByText('No properties match these filters.')).toBeVisible();
  });
});
