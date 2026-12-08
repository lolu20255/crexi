import type { Database } from '../db/database.module.js';
import type { User } from '../db/schema.js';
import { UsersService } from './users.service.js';

const USER: User = {
  id: 1,
  name: 'Demo Investor',
  email: 'demo@example.com',
  passwordHash: '$2b$10$secret',
  phone: null,
  company: 'Harbor',
  createdAt: new Date('2026-01-01T00:00:00Z'),
};

function mockDatabase() {
  const set = vi.fn(() => ({ where: () => ({ returning: () => Promise.resolve([USER]) }) }));
  const select = vi.fn(() => ({ from: () => ({ where: () => Promise.resolve([USER]) }) }));
  return { set, select, db: { update: () => ({ set }), select } as unknown as Database };
}

describe('UsersService.updateProfile', () => {
  it('only writes the fields that were sent, keeping null to clear one', async () => {
    const { set, db } = mockDatabase();

    const user = await new UsersService(db).updateProfile(1, { name: undefined, phone: null, company: 'Acme' });

    expect(set).toHaveBeenCalledWith({ phone: null, company: 'Acme' });
    expect(user).not.toHaveProperty('passwordHash');
  });

  it('skips the update when nothing was sent', async () => {
    const { set, select, db } = mockDatabase();

    await new UsersService(db).updateProfile(1, { name: undefined, phone: undefined, company: undefined });

    expect(set).not.toHaveBeenCalled();
    expect(select).toHaveBeenCalled();
  });
});
