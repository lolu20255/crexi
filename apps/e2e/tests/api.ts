import { APIRequestContext } from '@playwright/test';

const API_URL = 'http://localhost:3000/api';

export interface ListingSummary {
  id: number;
  title: string;
}

/** Returns an active listing the demo user has not saved, so the favorites test starts clean. */
export async function findUnsavedListing(request: APIRequestContext): Promise<ListingSummary> {
  const savedIds: number[] = await (await request.get(`${API_URL}/favorites/ids`)).json();
  const page = await (await request.get(`${API_URL}/listings?pageSize=50`)).json();
  const listing = page.items.find((item: ListingSummary) => !savedIds.includes(item.id));
  if (!listing) throw new Error('Every seeded listing is saved; run pnpm db:seed.');
  return listing;
}

export async function unsaveListing(request: APIRequestContext, listingId: number): Promise<void> {
  await request.delete(`${API_URL}/favorites/${listingId}`);
}

export async function deleteListing(request: APIRequestContext, listingId: number): Promise<void> {
  await request.delete(`${API_URL}/listings/${listingId}`);
}
