import { describe, expect, it } from 'vitest';
import { inventoryUpdateSchema, parseTzsMinor } from '@/lib/market.schemas';

const update = { id: '00000000-0000-4000-8000-000000000001', stock_count: 5,
  price_minor: 1500000, expected_stock_count: 4, expected_price_minor: 1400000 };

describe('Panda inventory rules', () => {
  it('stores TZS prices in integer minor units without rounding the input', () => {
    expect(parseTzsMinor('15000')).toBe(1500000);
    expect(parseTzsMinor('19.99')).toBe(1999);
    expect(() => parseTzsMinor('19.999')).toThrow();
  });
  it('permits zero stock and rejects negative or fractional stock', () => {
    expect(inventoryUpdateSchema.safeParse({ ...update, stock_count: 0 }).success).toBe(true);
    expect(inventoryUpdateSchema.safeParse({ ...update, stock_count: -1 }).success).toBe(false);
    expect(inventoryUpdateSchema.safeParse({ ...update, stock_count: 1.5 }).success).toBe(false);
  });
  it('requires the prior stock and price so concurrent edits cannot silently overwrite changes', () => {
    const { expected_stock_count: _stock, ...missingStock } = update;
    const { expected_price_minor: _price, ...missingPrice } = update;
    expect(inventoryUpdateSchema.safeParse(update).success).toBe(true);
    expect(inventoryUpdateSchema.safeParse(missingStock).success).toBe(false);
    expect(inventoryUpdateSchema.safeParse(missingPrice).success).toBe(false);
  });
});