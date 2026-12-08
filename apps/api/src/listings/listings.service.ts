import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, asc, desc, eq, gte, ilike, inArray, lte, or, sql, type SQL } from 'drizzle-orm';
import { DRIZZLE, type Database } from '../db/database.module.js';
import { listings, type Listing } from '../db/schema.js';
import { CreateListingDto } from './dto/create-listing.dto.js';
import type { ListingSort, SearchListingsDto } from './dto/search-listings.dto.js';
import { UpdateListingDto } from './dto/update-listing.dto.js';

const SORT_ORDER: Record<ListingSort, SQL[]> = {
  newest: [desc(listings.createdAt), desc(listings.id)],
  price_asc: [sql`${listings.price} asc nulls last`, desc(listings.id)],
  price_desc: [sql`${listings.price} desc nulls last`, desc(listings.id)],
  cap_rate_desc: [sql`${listings.capRate} desc nulls last`, desc(listings.id)],
  size_desc: [sql`${listings.buildingSizeSqft} desc nulls last`, asc(listings.id)],
};

export interface ListingPage {
  items: Listing[];
  total: number;
  page: number;
  pageSize: number;
}

@Injectable()
export class ListingsService {
  constructor(@Inject(DRIZZLE) private readonly db: Database) {}

  async search(query: SearchListingsDto): Promise<ListingPage> {
    const where = this.buildFilters(query);
    const [items, total] = await Promise.all([
      this.db
        .select()
        .from(listings)
        .where(where)
        .orderBy(...SORT_ORDER[query.sort])
        .limit(query.pageSize)
        .offset((query.page - 1) * query.pageSize),
      this.db.$count(listings, where),
    ]);
    return { items, total, page: query.page, pageSize: query.pageSize };
  }

  async findOne(id: number): Promise<Listing> {
    const [listing] = await this.db.select().from(listings).where(eq(listings.id, id));
    if (!listing) throw new NotFoundException(`Listing ${id} not found`);
    return listing;
  }

  async create(dto: CreateListingDto): Promise<Listing> {
    const [listing] = await this.db.insert(listings).values(dto).returning();
    return listing;
  }

  async update(id: number, dto: UpdateListingDto): Promise<Listing> {
    const [listing] = await this.db
      .update(listings)
      .set({ ...dto, updatedAt: new Date() })
      .where(eq(listings.id, id))
      .returning();
    if (!listing) throw new NotFoundException(`Listing ${id} not found`);
    return listing;
  }

  async remove(id: number): Promise<void> {
    const deleted = await this.db.delete(listings).where(eq(listings.id, id)).returning({ id: listings.id });
    if (deleted.length === 0) throw new NotFoundException(`Listing ${id} not found`);
  }

  private buildFilters(query: SearchListingsDto): SQL | undefined {
    const filters: (SQL | undefined)[] = [
      this.textFilter(query.q),
      query.propertyTypes?.length ? inArray(listings.propertyType, query.propertyTypes) : undefined,
      query.listingType ? eq(listings.listingType, query.listingType) : undefined,
      query.state ? eq(listings.state, query.state.toUpperCase()) : undefined,
      query.city ? ilike(listings.city, query.city) : undefined,
      query.minPrice !== undefined ? gte(listings.price, query.minPrice) : undefined,
      query.maxPrice !== undefined ? lte(listings.price, query.maxPrice) : undefined,
      query.minSize !== undefined ? gte(listings.buildingSizeSqft, query.minSize) : undefined,
      query.maxSize !== undefined ? lte(listings.buildingSizeSqft, query.maxSize) : undefined,
    ];
    return and(...filters);
  }

  private textFilter(q: string | undefined): SQL | undefined {
    if (!q?.trim()) return undefined;
    const pattern = `%${q.trim()}%`;
    return or(ilike(listings.title, pattern), ilike(listings.city, pattern), ilike(listings.address, pattern));
  }
}
