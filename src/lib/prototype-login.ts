// Prototype-only sign-in shortcuts. Maps a typed username to the account that
// actually exists in the backend, so the sign-in box can accept either an email
// address or a short username. Remove this module (and its use in /auth) when
// the prototype moves to named accounts only.

export const PROTOTYPE_ACCOUNTS: Record<string, string> = {
  admin1: 'admin1@admin1.com',
  admin: 'admin1@admin1.com',
};

/** Returns the email address to sign in with for the typed account value. */
export function resolveAccount(input: string): string {
  const raw = (input ?? '').trim();
  if (!raw) return raw;
  if (raw.includes('@')) return raw;
  return PROTOTYPE_ACCOUNTS[raw.toLowerCase()] ?? raw;
}
