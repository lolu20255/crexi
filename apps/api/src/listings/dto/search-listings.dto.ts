import { Transform, Type } from 'class-transformer';
import { IsArray, IsIn, IsInt, IsOptional, IsString, Length, Max, Min } from 'class-validator';
import {
  LISTING_TYPES,
  PROPERTY_TYPES,
  type ListingType,
  type PropertyType,
} from '../../db/schema.js';

export const LISTING_SORTS = ['newest', 'price_asc', 'price_desc', 'cap_rate_desc', 'size_desc'] as const;
export const MAX_PAGE_SIZE = 50;

export type ListingSort = (typeof LISTING_SORTS)[number];

const toArray = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.split(',').filter(Boolean) : value; // ?propertyTypes=retail,office

export class SearchListingsDto {
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @Transform(toArray)
  @IsArray()
  @IsIn(PROPERTY_TYPES, { each: true })
  propertyTypes?: PropertyType[];

  @IsOptional()
  @IsIn(LISTING_TYPES)
  listingType?: ListingType;

  @IsOptional()
  @Length(2, 2)
  state?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  maxPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minSize?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  maxSize?: number;

  @IsOptional()
  @IsIn(LISTING_SORTS)
  sort: ListingSort = 'newest';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_PAGE_SIZE)
  pageSize = 12;
}
