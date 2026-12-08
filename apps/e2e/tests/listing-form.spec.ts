import { expect, test } from '@playwright/test';
import { deleteListing } from './api';

const TITLE = `E2E Retail Strip ${Date.now()}`;

let createdId: number | undefined;

test.afterEach(async ({ request }) => {
  if (createdId !== undefined) await deleteListing(request, createdId);
  createdId = undefined;
});

test('shows validation errors when the form is submitted empty', async ({ page }) => {
  await page.goto('/listings/new');

  await page.getByRole('button', { name: 'Publish listing' }).click();

  await expect(page.getByText('At least 5 characters.')).toBeVisible();
  await expect(page.getByText('5-digit ZIP.')).toBeVisible();
  await expect(page).toHaveURL(/\/listings\/new$/);
});

test('creates, edits and deletes a listing', async ({ page }) => {
  await page.goto('/listings/new');
  await fillListingForm(page);

  await page.getByRole('button', { name: 'Publish listing' }).click();

  await expect(page).toHaveURL(/\/listings\/\d+$/);
  createdId = Number(page.url().split('/').pop());
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(TITLE);

  await page.getByRole('link', { name: 'Edit listing' }).click();
  await field(page, 'Title').fill(`${TITLE} (edited)`);
  await page.getByRole('button', { name: 'Save changes' }).click();

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(`${TITLE} (edited)`);

  await page.getByRole('button', { name: 'Delete' }).click();

  await expect(page).toHaveURL(/\/$/);
  createdId = undefined; // Already deleted through the UI.
});

function field(page: import('@playwright/test').Page, label: string) {
  return page.getByLabel(label, { exact: true });
}

async function fillListingForm(page: import('@playwright/test').Page): Promise<void> {
  await field(page, 'Title').fill(TITLE);
  await field(page, 'Description').fill('A fully leased neighborhood retail strip with national tenants.');
  await field(page, 'Asking price ($)').fill('2450000');
  await field(page, 'Cap rate (%)').fill('6.25');
  await field(page, 'Building size (SF)').fill('12000');
  await field(page, 'Address').fill('100 Test Ave');
  await field(page, 'City').fill('Boca Raton');
  await field(page, 'State').fill('fl');
  await field(page, 'ZIP').fill('33431');
  await field(page, 'Name').fill('Jane Broker');
  await field(page, 'Company').fill('Plotline Realty');
  await field(page, 'Phone').fill('5615550100');
  await field(page, 'Email').fill('jane@example.com');
}
