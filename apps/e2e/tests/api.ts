import { APIRequestContext, Page } from '@playwright/test';

const API_URL = 'http://localhost:3000/api';
const DEMO_EMAIL = 'demo@example.com';
const DEMO_PASSWORD = 'demo1234';
const TOKEN_KEY = 'plotline.token'; // Same localStorage keys as AuthStore.
const USER_KEY = 'plotline.user';

export interface ListingSummary {
  id: number;
  title: string;
}

export interface Session {
  accessToken: string;
  user: { id: number; name: string; phone: string | null; company: string | null };
}

export const DEMO_CREDENTIALS = { email: DEMO_EMAIL, password: DEMO_PASSWORD };

export async function loginViaApi(request: APIRequestContext): Promise<Session> {
  const response = await request.post(`${API_URL}/auth/login`, { data: DEMO_CREDENTIALS });
  if (!response.ok()) throw new Error(`Demo login failed (${response.status()}); run pnpm db:seed.`);
  return response.json();
}

/** Starts the page already signed in, the way AuthStore restores a session after a reload. */
export async function signInPage(page: Page, session: Session): Promise<void> {
  await page.addInitScript(
    ([tokenKey, userKey, token, user]) => {
      localStorage.setItem(tokenKey, token);
      localStorage.setItem(userKey, user);
    },
    [TOKEN_KEY, USER_KEY, session.accessToken, JSON.stringify(session.user)],
  );
}

/** Returns an active listing the demo user has not saved, so the favorites test starts clean. */
export async function findUnsavedListing(request: APIRequestContext, session: Session): Promise<ListingSummary> {
  const savedIds: number[] = await (await request.get(`${API_URL}/favorites/ids`, authHeader(session))).json();
  const page = await (await request.get(`${API_URL}/listings?pageSize=50`)).json();
  const listing = page.items.find((item: ListingSummary) => !savedIds.includes(item.id));
  if (!listing) throw new Error('Every seeded listing is saved; run pnpm db:seed.');
  return listing;
}

export async function unsaveListing(request: APIRequestContext, session: Session, listingId: number): Promise<void> {
  await request.delete(`${API_URL}/favorites/${listingId}`, authHeader(session));
}

export async function restoreProfile(request: APIRequestContext, session: Session): Promise<void> {
  const { name, phone, company } = session.user;
  await request.patch(`${API_URL}/me`, { ...authHeader(session), data: { name, phone, company } });
}

export async function deleteListing(request: APIRequestContext, listingId: number): Promise<void> {
  await request.delete(`${API_URL}/listings/${listingId}`);
}

function authHeader(session: Session) {
  return { headers: { Authorization: `Bearer ${session.accessToken}` } };
}
