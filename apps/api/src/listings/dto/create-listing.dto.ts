import {
  ArrayMaxSize,
  IsArray,
  IsEmail,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  Max,
  Min,
  MinLength,
} from 'class-validator';
import {
  LISTING_STATUSES,
  LISTING_TYPES,
  PROPERTY_TYPES,
  type ListingStatus,
  type ListingType,
  type PropertyType,
} from '../../db/schema.js';

export class CreateListingDto {
  @IsString()
  @MinLength(5)
  title: string;

  @IsIn(PROPERTY_TYPES)
  propertyType: PropertyType;

  @IsIn(LISTING_TYPES)
  listingType: ListingType;

  @IsOptional()
  @IsIn(LISTING_STATUSES)
  status?: ListingStatus;

  @IsOptional()
  @IsInt()
  @Min(0)
  price?: number | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  leaseRateSqftYear?: number | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  capRate?: number | null;

  @IsOptional()
  @IsInt()
  noi?: number | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  buildingSizeSqft?: number | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  lotSizeAcres?: number | null;

  @IsOptional()
  @IsInt()
  @Min(1800)
  @Max(2100)
  yearBuilt?: number | null;

  @IsString()
  @MinLength(3)
  address: string;

  @IsString()
  @MinLength(2)
  city: string;

  @Length(2, 2)
  state: string;

  @Length(5, 10)
  zip: string;

  @IsString()
  @MinLength(20)
  description: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsUrl({}, { each: true })
  imageUrls?: string[];

  @IsString()
  brokerName: string;

  @IsString()
  brokerCompany: string;

  @IsString()
  @Length(7, 20)
  brokerPhone: string;

  @IsEmail()
  brokerEmail: string;
}
