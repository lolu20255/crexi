import bcrypt from 'bcryptjs';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.js';
import { favorites, listings, users, type NewListing, type PropertyType } from './schema.js';

const LISTING_COUNT = 50;
const DEMO_USER = { name: 'Demo Investor', email: 'demo@example.com', password: 'demo1234' };
const BCRYPT_COST = 10;
const CITIES = [
  { city: 'Boca Raton', state: 'FL', zip: '33431' },
  { city: 'Miami', state: 'FL', zip: '33130' },
  { city: 'Tampa', state: 'FL', zip: '33602' },
  { city: 'Austin', state: 'TX', zip: '78701' },
  { city: 'Dallas', state: 'TX', zip: '75201' },
  { city: 'Phoenix', state: 'AZ', zip: '85004' },
  { city: 'Los Angeles', state: 'CA', zip: '90012' },
  { city: 'Atlanta', state: 'GA', zip: '30303' },
  { city: 'Nashville', state: 'TN', zip: '37203' },
  { city: 'Denver', state: 'CO', zip: '80202' },
];
const STREETS = ['Main St', 'Commerce Blvd', 'Industrial Pkwy', 'Market St', 'Oak Ave', 'Harbor Dr', 'Central Ave'];
const TITLE_PREFIXES: Record<PropertyType, string[]> = {
  retail: ['Shadow-Anchored Strip Center', 'Single-Tenant NNN Retail', 'Neighborhood Retail Plaza'],
  office: ['Class A Office Tower', 'Medical Office Building', 'Creative Office Suites'],
  industrial: ['Distribution Warehouse', 'Flex Industrial Park', 'Cold Storage Facility'],
  multifamily: ['Garden-Style Apartments', 'Value-Add Multifamily', 'Mid-Rise Apartment Community'],
  land: ['Entitled Development Land', 'Commercial Pad Site', 'Infill Land Parcel'],
  hospitality: ['Select-Service Hotel', 'Boutique Hotel', 'Extended-Stay Hotel'],
  mixed_use: ['Mixed-Use Retail & Residential', 'Downtown Mixed-Use Building', 'Live/Work Lofts'],
};
const BROKERS = [
  { brokerName: 'Dana Whitfield', brokerCompany: 'Harbor Capital Realty', brokerPhone: '305-555-0142' },
  { brokerName: 'Luis Ortega', brokerCompany: 'Summit CRE Partners', brokerPhone: '512-555-0198' },
  { brokerName: 'Priya Natarajan', brokerCompany: 'Keystone Commercial', brokerPhone: '404-555-0117' },
];

let randomState = 42; // Fixed seed so every reseed produces the same listings.

function random(): number {
  randomState = (randomState * 1664525 + 1013904223) % 2 ** 32;
  return randomState / 2 ** 32;
}

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(random() * items.length)];
}

function between(min: number, max: number, step = 1): number {
  return Math.round((min + random() * (max - min)) / step) * step;
}

function buildFinancials(propertyType: PropertyType, isSale: boolean) {
  const buildingSizeSqft = propertyType === 'land' ? null : between(2_000, 250_000, 100);
  const price = isSale && random() > 0.1 ? between(500_000, 45_000_000, 5_000) : null;
  const capRate = price && propertyType !== 'land' ? between(450, 900) / 100 : null;
  const noi = price && capRate ? Math.round((price * capRate) / 100) : null;
  const leaseRateSqftYear = isSale ? null : between(1200, 6500) / 100;
  return { buildingSizeSqft, price, capRate, noi, leaseRateSqftYear };
}

function buildListing(index: number): NewListing {
  const propertyType = pick(schema.PROPERTY_TYPES);
  const listingType = random() > 0.3 ? 'sale' : 'lease';
  const location = pick(CITIES);
  const broker = pick(BROKERS);
  const title = `${pick(TITLE_PREFIXES[propertyType])} in ${location.city}`;
  return {
    title,
    propertyType,
    listingType,
    status: random() > 0.85 ? 'under_contract' : 'active',
    ...buildFinancials(propertyType, listingType === 'sale'),
    lotSizeAcres: between(25, 2500) / 100,
    yearBuilt: propertyType === 'land' ? null : between(1965, 2024),
    address: `${between(100, 9900)} ${pick(STREETS)}`,
    ...location,
    description: `${title}. Well-located ${propertyType.replace('_', ' ')} asset with strong visibility, ample parking and easy highway access. Ideal for investors or owner-users looking for a stable opportunity in a growing market.`,
    imageUrls: [1, 2, 3].map((photo) => `https://picsum.photos/seed/listing-${index}-${photo}/1200/800`),
    ...broker,
    brokerEmail: `${broker.brokerName.split(' ')[0].toLowerCase()}@example.com`,
    createdAt: new Date(Date.now() - index * 36 * 60 * 60 * 1000),
  };
}

async function seed() {
  process.loadEnvFile();
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pool, { schema });
  await db.execute(sql`truncate ${favorites}, ${listings}, ${users} restart identity cascade`);
  const { password, ...demoUser } = DEMO_USER;
  await db.insert(users).values({ ...demoUser, passwordHash: await bcrypt.hash(password, BCRYPT_COST) });
  const rows = Array.from({ length: LISTING_COUNT }, (_, index) => buildListing(index));
  await db.insert(listings).values(rows);
  console.log(`Seeded 1 user and ${rows.length} listings`);
  await pool.end();
}

await seed();
