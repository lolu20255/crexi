import type { User } from '../db/schema.js';

export type PublicUser = Pick<User, 'id' | 'email' | 'name' | 'phone' | 'company' | 'createdAt'>;

/** The only shape a user leaves the API in: picks fields explicitly so passwordHash can never leak. */
export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    company: user.company,
    createdAt: user.createdAt,
  };
}
