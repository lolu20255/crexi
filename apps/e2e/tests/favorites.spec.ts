import { expect, test } from '@playwright/test';
import { findUnsavedListing, ListingSummary, loginViaApi, Session, signInPage, unsaveListing } from './api';

let session: Session;
let listing: ListingSummary;

test.beforeEach(async ({ page, request }) => {
  session = await loginViaApi(request);
  listing = await findUnsavedListing(request, session);
  await signInPage(page, session);
});

test.afterEach(async ({ request }) => {
  await unsaveListing(request, session, listing.id);
});

test('saving a listing adds it to the saved page, and un-saving hides it', async ({ page }) => {
  await page.goto(`/listings/${listing.id}`);

  await page.getByRole('button', { name: 'Save listing' }).click();

  await expect(page.getByRole('button', { name: 'Remove from saved' })).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('link', { name: /^Saved/ }).click();
  const savedCard = page.locator('app-listing-card', { hasText: listing.title });
  await expect(savedCard).toBeVisible();

  await savedCard.getByRole('button', { name: 'Remove from saved' }).click();

  await expect(savedCard).toBeHidden();
});

test.describe('signed out', () => {
  test('saving sends the visitor to log in and back', async ({ browser }) => {
    const page = await browser.newPage(); // A fresh page without the signed-in init script.
    await page.goto(`/listings/${listing.id}`);

    await page.getByRole('button', { name: 'Save listing' }).click();

    await expect(page).toHaveURL(new RegExp(`/login\\?returnUrl=%2Flistings%2F${listing.id}`));
    await page.close();
  });
});
