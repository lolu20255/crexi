import {
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core';

export const PROPERTY_TYPES = [
  'retail',
  'office',
  'industrial',
  'multifamily',
  'land',
  'hospitality',
  'mixed_use',
] as const;
export const LISTING_TYPES = ['sale', 'lease'] as const;
export const LISTING_STATUSES = ['active', 'under_contract', 'sold'] as const;

export const propertyTypeEnum = pgEnum('property_type', PROPERTY_TYPES);
export const listingTypeEnum = pgEnum('listing_type', LISTING_TYPES);
export const listingStatusEnum = pgEnum('listing_status', LISTING_STATUSES);

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(), // Stored lowercased; login normalizes before lookup.
  passwordHash: text('password_hash').notNull(),
  phone: text('phone'),
  company: text('company'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const listings = pgTable('listings', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  propertyType: propertyTypeEnum('property_type').notNull(),
  listingType: listingTypeEnum('listing_type').notNull(),
  status: listingStatusEnum('status').notNull().default('active'),
  price: integer('price'), // Whole dollars; null means "unpriced" / call for offers.
  leaseRateSqftYear: numeric('lease_rate_sqft_year', { precision: 10, scale: 2, mode: 'number' }),
  capRate: numeric('cap_rate', { precision: 5, scale: 2, mode: 'number' }),
  noi: integer('noi'),
  buildingSizeSqft: integer('building_size_sqft'),
  lotSizeAcres: numeric('lot_size_acres', { precision: 10, scale: 2, mode: 'number' }),
  yearBuilt: integer('year_built'),
  address: text('address').notNull(),
  city: text('city').notNull(),
  state: varchar('state', { length: 2 }).notNull(),
  zip: varchar('zip', { length: 10 }).notNull(),
  description: text('description').notNull(),
  imageUrls: jsonb('image_urls').$type<string[]>().notNull().default([]),
  brokerName: text('broker_name').notNull(),
  brokerCompany: text('broker_company').notNull(),
  brokerPhone: varchar('broker_phone', { length: 20 }).notNull(),
  brokerEmail: varchar('broker_email', { length: 255 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const favorites = pgTable(
  'favorites',
  {
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    listingId: integer('listing_id')
      .notNull()
      .references(() => listings.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.listingId] })],
);

export type User = typeof users.$inferSelect;
export type Listing = typeof listings.$inferSelect;
export type NewListing = typeof listings.$inferInsert;
export type PropertyType = (typeof PROPERTY_TYPES)[number];
export type ListingType = (typeof LISTING_TYPES)[number];
export type ListingStatus = (typeof LISTING_STATUSES)[number];
