import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PRODUCTS } from './products.js';

const publicDir = fileURLToPath(new URL('../../public', import.meta.url));

describe('PRODUCTS', () => {
  it('has unique ids and names', () => {
    expect(new Set(PRODUCTS.map(p => p.id)).size).toBe(PRODUCTS.length);
    expect(new Set(PRODUCTS.map(p => p.name)).size).toBe(PRODUCTS.length);
  });

  it('has a photo for every lolly', () => {
    const missing = PRODUCTS.filter(p => !existsSync(publicDir + p.image) || !existsSync(publicDir + p.thumb));
    expect(missing).toEqual([]);
  });

  it('uses photos, not drawings', () => {
    expect(PRODUCTS.filter(p => p.image.endsWith('.svg'))).toEqual([]);
  });
});
