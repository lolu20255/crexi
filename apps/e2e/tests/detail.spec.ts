import { expect, test } from '@playwright/test';

test('opens a listing from search and shows its details', async ({ page }) => {
  await page.goto('/');
  const firstCard = page.locator('app-listing-card').first();
  const title = (await firstCard.locator('h3').textContent())?.trim() ?? '';

  await firstCard.click();

  await expect(page).toHaveURL(/\/listings\/\d+$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
  await expect(page.getByText('Listing broker')).toBeVisible();
  await expect(page.getByText('Property type', { exact: true })).toBeVisible();
});

test('shows a not-found message for an unknown listing', async ({ page }) => {
  await page.goto('/listings/999999');

  await expect(page.getByText('This listing could not be found.')).toBeVisible();
});
