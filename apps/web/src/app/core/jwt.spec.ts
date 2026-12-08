import { isTokenExpired } from './jwt';

const NOW = Date.UTC(2026, 11, 8, 12);

describe('isTokenExpired', () => {
  it('compares the exp claim with now', () => {
    expect(isTokenExpired(tokenWith({ exp: NOW / 1000 + 60 }), NOW)).toBe(false);
    expect(isTokenExpired(tokenWith({ exp: NOW / 1000 - 1 }), NOW)).toBe(true);
  });

  it('reads base64url payloads', () => {
    const token = tokenWith({ exp: NOW / 1000 - 1, name: '??>>' }).replace(/\+/g, '-').replace(/\//g, '_');

    expect(isTokenExpired(token, NOW)).toBe(true);
  });

  it('leaves tokens without a readable exp to the API', () => {
    expect(isTokenExpired('not-a-jwt', NOW)).toBe(false);
    expect(isTokenExpired(tokenWith({ sub: 1 }), NOW)).toBe(false);
  });
});

function tokenWith(claims: object): string {
  return `header.${btoa(JSON.stringify(claims))}.signature`;
}
