import type { User } from '../db/schema.js';
import { toPublicUser } from './public-user.js';

describe('toPublicUser', () => {
  it('keeps the public fields and drops passwordHash', () => {
    const createdAt = new Date('2026-01-01T00:00:00Z');
    const user: User = {
      id: 7,
      name: 'Ana',
      email: 'ana@example.com',
      passwordHash: '$2b$10$secret',
      phone: '+1 305 555 0100',
      company: 'Harbor Capital',
      createdAt,
    };

    expect(toPublicUser(user)).toEqual({
      id: 7,
      email: 'ana@example.com',
      name: 'Ana',
      phone: '+1 305 555 0100',
      company: 'Harbor Capital',
      createdAt,
    });
  });
});
