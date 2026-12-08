/** True once the token's `exp` claim has passed. Tokens without a readable `exp` are left to the API to judge. */
export function isTokenExpired(token: string, now = Date.now()): boolean {
  const exp = readExpiry(token);
  return exp !== null && exp * 1000 <= now;
}

function readExpiry(token: string): number | null {
  const payload = token.split('.')[1];
  if (!payload) return null;
  try {
    const claims = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return typeof claims.exp === 'number' ? claims.exp : null;
  } catch {
    return null; // Not a JWT we can read: the API's 401 will end the session instead.
  }
}
