import { describe, it, expect } from 'vitest';
import { resolveAccount, PROTOTYPE_ACCOUNTS } from '@/lib/prototype-login';

describe('Prototype sign-in shortcuts', () => {
  it('maps the typed username admin1 to the administrator account', () => {
    expect(resolveAccount('admin1')).toBe('admin1@admin1.com');
  });

  it('maps the typed username admin to the same account, ignoring case and spaces', () => {
    expect(resolveAccount('Admin')).toBe('admin1@admin1.com');
    expect(resolveAccount('  ADMIN1  ')).toBe('admin1@admin1.com');
  });

  it('leaves a real email address untouched', () => {
    expect(resolveAccount('sabrisa@gmail.com')).toBe('sabrisa@gmail.com');
  });

  it('does not invent an account for an unknown username', () => {
    expect(resolveAccount('nobody')).toBe('nobody');
    expect(resolveAccount('')).toBe('');
  });

  it('only points shortcuts at the one prototype account', () => {
    expect([...new Set(Object.values(PROTOTYPE_ACCOUNTS))]).toEqual(['admin1@admin1.com']);
  });
});
