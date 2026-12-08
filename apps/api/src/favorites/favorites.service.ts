import { Inject, Injectable } from '@nestjs/common';
import { and, desc, eq, getTableColumns } from 'drizzle-orm';
import { DRIZZLE, type Database } from '../db/database.module.js';
import { favorites, listings, type Listing } from '../db/schema.js';
import { ListingsService } from '../listings/listings.service.js';

@Injectable()
export class FavoritesService {
  constructor(
    @Inject(DRIZZLE) private readonly db: Database,
    private readonly listingsService: ListingsService,
  ) {}

  findListings(userId: number): Promise<Listing[]> {
    return this.db
      .select(getTableColumns(listings))
      .from(favorites)
      .innerJoin(listings, eq(favorites.listingId, listings.id))
      .where(eq(favorites.userId, userId))
      .orderBy(desc(favorites.createdAt));
  }

  async findListingIds(userId: number): Promise<number[]> {
    const rows = await this.db
      .select({ listingId: favorites.listingId })
      .from(favorites)
      .where(eq(favorites.userId, userId));
    return rows.map((row) => row.listingId);
  }

  async add(userId: number, listingId: number): Promise<void> {
    await this.listingsService.findOne(listingId); // 404s before the FK error would.
    await this.db.insert(favorites).values({ userId, listingId }).onConflictDoNothing();
  }

  async remove(userId: number, listingId: number): Promise<void> {
    await this.db
      .delete(favorites)
      .where(and(eq(favorites.userId, userId), eq(favorites.listingId, listingId)));
  }
}
