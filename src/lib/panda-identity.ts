import { z } from 'zod';

export function normalizeTanzaniaPhone(value: string): string {
  const clean = value.trim().replace(/[\s()-]/g, '');
  const phone = clean.startsWith('0') ? `+255${clean.slice(1)}` : clean.startsWith('255') ? `+${clean}` : clean;
  if (!/^\+255[67]\d{8}$/.test(phone)) throw new Error('Enter a Tanzanian mobile number, for example 0712 345 678.');
  return phone;
}
export const pandaSignupSchema = z.object({
  display_name: z.string().trim().min(2).max(100),
  contact_phone: z.string().transform((value, context) => {
    try { return normalizeTanzaniaPhone(value); }
    catch { context.addIssue({ code: z.ZodIssueCode.custom, message: 'Enter a valid Tanzanian mobile number.' }); return z.NEVER; }
  }),
  preferred_language: z.enum(['en', 'sw']),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(128),
});
export function entryAfterSession(hasUser: boolean): 'market' | 'onboarding' {
  return hasUser ? 'market' : 'onboarding';
}
export function destinationAfterSignup(hasSession: boolean): 'market' | 'confirmation' {
  return hasSession ? 'market' : 'confirmation';
}
export function canRecoverPassword(recoveryUserId: string | undefined, currentUserId: string | undefined): boolean {
  return !!recoveryUserId && recoveryUserId === currentUserId;
}
