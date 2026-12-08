import { expect, test } from '@playwright/test';
import { DEMO_CREDENTIALS, loginViaApi, restoreProfile, Session, signInPage } from './api';

test.describe('login', () => {
  test('shows the server message for a wrong password', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(DEMO_CREDENTIALS.email);
    await page.getByLabel('Password').fill('wrong-password');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page.getByRole('alert')).toHaveText('Invalid email or password');
    await expect(page).toHaveURL(/\/login/);
  });

  test('signs in, returns to the guarded page, and logs out', async ({ page }) => {
    await page.goto('/profile');
    await expect(page).toHaveURL(/\/login\?returnUrl=%2Fprofile/);

    await page.getByLabel('Email').fill(DEMO_CREDENTIALS.email);
    await page.getByLabel('Password').fill(DEMO_CREDENTIALS.password);
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page).toHaveURL(/\/profile$/);
    await expect(page.getByTestId('profile-email')).toHaveText(DEMO_CREDENTIALS.email);
    await expect(page.getByTestId('header-user')).toBeVisible();

    await page.getByRole('button', { name: 'Log out' }).click();

    await expect(page.getByRole('link', { name: 'Log in' })).toBeVisible();
    await expect(page.getByTestId('header-user')).toBeHidden();
  });
});

test('an expired stored session lets the visitor stay on a public page', async ({ page }) => {
  const expired = `header.${Buffer.from(JSON.stringify({ sub: 1, exp: 1 })).toString('base64url')}.signature`;
  await page.addInitScript((token) => {
    localStorage.setItem('plotline.token', token);
    localStorage.setItem('plotline.user', JSON.stringify({ id: 1, name: 'Demo Investor' }));
  }, expired);

  await page.goto('/listings/1');

  await expect(page).toHaveURL(/\/listings\/1$/);
  await expect(page.getByRole('link', { name: 'Log in' })).toBeVisible();
});

test.describe('profile', () => {
  let session: Session;

  test.beforeEach(async ({ page, request }) => {
    session = await loginViaApi(request);
    await signInPage(page, session);
  });

  test.afterEach(async ({ request }) => {
    await restoreProfile(request, session);
  });

  test('saves name and company and updates the header', async ({ page }) => {
    await page.goto('/profile');
    const nameInput = page.locator('input[formcontrolname="name"]');
    await expect(nameInput).toHaveValue(session.user.name);

    await nameInput.fill('E2E Investor');
    await page.locator('input[formcontrolname="company"]').fill('Plotline QA');
    await page.getByRole('button', { name: 'Save profile' }).click();

    await expect(page.getByRole('status')).toHaveText('Profile saved.');
    await expect(page.getByTestId('header-user')).toHaveText('E2E Investor');
  });

  test('shows the API validation message for an invalid phone', async ({ page }) => {
    await page.goto('/profile');

    await page.locator('input[formcontrolname="phone"]').fill('call me');
    await page.getByRole('button', { name: 'Save profile' }).click();

    await expect(page.getByText(/phone/i).last()).toBeVisible();
    await expect(page.getByRole('status')).toBeHidden();
  });
});
