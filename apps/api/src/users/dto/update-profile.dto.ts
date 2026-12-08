import { Transform } from 'class-transformer';
import { IsOptional, IsString, Matches, MaxLength, MinLength, ValidateIf } from 'class-validator';

const PHONE_PATTERN = /^[0-9+\-() ]{7,20}$/; // Loose on purpose: digits, spaces, + - ( ).

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const trimOrNull = ({ value }: { value: unknown }) => {
  if (typeof value !== 'string') return value;
  return value.trim() || null; // An empty string clears the field.
};

export class UpdateProfileDto {
  @ValidateIf((_, value) => value !== undefined) // Unlike IsOptional, rejects null: name is required in the DB.
  @Transform(trim)
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @Transform(trimOrNull)
  @IsString()
  @Matches(PHONE_PATTERN, { message: 'phone may only contain digits, spaces and + - ( ) (7 to 20 characters)' })
  phone?: string | null;

  @IsOptional()
  @Transform(trimOrNull)
  @IsString()
  @MaxLength(120)
  company?: string | null;
}
