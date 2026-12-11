import { z } from 'zod';

export const catalogSearchSchema = z.object({
  q: z.string().trim().max(100).default(''),
  ward: z.string().trim().max(100).default(''),
  category: z.string().max(50).default(''),
});
export const storeSchema = z.object({
  name: z.string().trim().min(2).max(100),
  store_type: z.enum(['cloud_duka', 'retail', 'restaurant', 'hotel', 'wholesale', 'services']),
  description: z.string().trim().max(2000).default(''),
  region: z.string().trim().min(2).max(100),
  ward: z.string().trim().min(2).max(100),
});
export function parseTzsMinor(value: string): number {
  const normalized = value.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) throw new Error('Enter a valid TZS price with at most two decimal places.');
  const [whole = '0', fraction = ''] = normalized.split('.');
  const amount = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (!Number.isSafeInteger(amount) || amount > 1_000_000_000_000) throw new Error('Price is too large.');
  return amount;
}
export const listingSchema = z.object({
  store_id: z.string().uuid(),
  category_id: z.enum(['produce', 'retail', 'restaurant', 'hospitality', 'wholesale', 'services']),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(3000).default(''),
  price_minor: z.number().int().min(0).max(1_000_000_000_000),
  unit: z.string().trim().min(1).max(30),
  stock_count: z.number().int().min(0).max(2_147_483_647),
});
export const publishSchema = z.object({ id: z.string().uuid(), kind: z.enum(['store', 'listing']), status: z.enum(['published', 'draft']) });
export const inventoryUpdateSchema = z.object({
  id: z.string().uuid(),
  stock_count: z.number().int().min(0).max(2_147_483_647),
  price_minor: z.number().int().min(0).max(1_000_000_000_000),
  expected_stock_count: z.number().int().min(0).max(2_147_483_647),
  expected_price_minor: z.number().int().min(0).max(1_000_000_000_000),
});
export const formatTzs = (minor: number) => new Intl.NumberFormat('en-TZ', { style: 'currency', currency: 'TZS', maximumFractionDigits: 2 }).format(minor / 100);
