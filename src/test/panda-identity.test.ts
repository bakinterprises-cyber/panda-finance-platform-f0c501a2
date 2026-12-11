import { describe, expect, it } from 'vitest';
import { canRecoverPassword, destinationAfterSignup, entryAfterSession, normalizeTanzaniaPhone, pandaSignupSchema } from '@/lib/panda-identity';

describe('Panda shared identity', () => {
  it('normalizes a local Tanzanian mobile contact without claiming verification', () => {
    expect(normalizeTanzaniaPhone('0712 345 678')).toBe('+255712345678');
    expect(normalizeTanzaniaPhone('255612345678')).toBe('+255612345678');
  });
  it('rejects an invalid mobile contact', () => {
    expect(() => normalizeTanzaniaPhone('12345')).toThrow();
  });
  it('requires a phone and email without choosing a permanent economic role', () => {
    expect(pandaSignupSchema.safeParse({ display_name: 'Brian', contact_phone: '', email: 'brian@example.com', password: 'test-password', preferred_language: 'sw' }).success).toBe(false);
    expect(pandaSignupSchema.parse({ display_name: 'Brian', contact_phone: '0712345678', email: 'brian@example.com', password: 'test-password', preferred_language: 'sw' }).preferred_language).toBe('sw');
  });
  it('returning signed-in people enter the market; guests receive an introduction', () => {
    expect(entryAfterSession(true)).toBe('market');
    expect(entryAfterSession(false)).toBe('onboarding');
  });
  it('an unconfirmed signup must stay in the confirmation state', () => {
    expect(destinationAfterSignup(false)).toBe('confirmation');
    expect(destinationAfterSignup(true)).toBe('market');
  });
  it('requires a verified recovery handoff for the same account', () => {
    expect(canRecoverPassword(undefined, 'account-a')).toBe(false);
    expect(canRecoverPassword('account-a', 'account-b')).toBe(false);
    expect(canRecoverPassword('account-a', 'account-a')).toBe(true);
  });
});
