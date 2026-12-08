import { expect, test } from '@playwright/test';
import { findUnsavedListing, ListingSummary, unsaveListing } from './api';

let listing: ListingSummary;

test.beforeEach(async ({ request }) => {
  listing = await findUnsavedListing(request);
});

test.afterEach(async ({ request }) => {
  await unsaveListing(request, listing.id);
});

test('saving a listing adds it to the saved page, and un-saving hides it', async ({ page }) => {
  await page.goto(`/listings/${listing.id}`);
  const saveButton = page.getByRole('button', { name: 'Save listing' });

  await saveButton.click();

  await expect(page.getByRole('button', { name: 'Remove from saved' })).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('link', { name: /^Saved/ }).click();
  const savedCard = page.locator('app-listing-card', { hasText: listing.title });
  await expect(savedCard).toBeVisible();

  await savedCard.getByRole('button', { name: 'Remove from saved' }).click();

  await expect(savedCard).toBeHidden();
});
