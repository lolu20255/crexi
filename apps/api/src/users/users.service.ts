import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DRIZZLE, type Database } from '../db/database.module.js';
import { users, type User } from '../db/schema.js';
import type { UpdateProfileDto } from './dto/update-profile.dto.js';
import { toPublicUser, type PublicUser } from './public-user.js';

@Injectable()
export class UsersService {
  constructor(@Inject(DRIZZLE) private readonly db: Database) {}

  /** Includes passwordHash: only for the auth flow, never return it from a controller. */
  async findByEmail(email: string): Promise<User | undefined> {
    const [user] = await this.db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async exists(id: number): Promise<boolean> {
    const [user] = await this.db.select({ id: users.id }).from(users).where(eq(users.id, id));
    return user !== undefined;
  }

  async findProfile(id: number): Promise<PublicUser> {
    const [user] = await this.db.select().from(users).where(eq(users.id, id));
    if (!user) throw new UnauthorizedException(); // Token outlived its user.
    return toPublicUser(user);
  }

  async updateProfile(id: number, dto: UpdateProfileDto): Promise<PublicUser> {
    const changes = definedFields(dto);
    if (Object.keys(changes).length === 0) return this.findProfile(id);
    const [user] = await this.db.update(users).set(changes).where(eq(users.id, id)).returning();
    if (!user) throw new UnauthorizedException();
    return toPublicUser(user);
  }
}

/** The transformed DTO carries every decorated key, absent ones as undefined; null stays (it clears a field). */
function definedFields(dto: UpdateProfileDto): UpdateProfileDto {
  return Object.fromEntries(Object.entries(dto).filter(([, value]) => value !== undefined));
}
