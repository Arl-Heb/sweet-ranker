import { describe, it, expect, vi, beforeEach } from 'vitest';

const insert = vi.fn();
let failNext = false;

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    from: () => ({
      insert: async (row) => {
        if (failNext) throw new TypeError('Failed to fetch');
        return insert(row);
      },
    }),
  }),
}));

const ranking = [
  { id: 'a', name: 'Pineapple Lumps' },
  { id: 'b', name: 'Jaffas' },
  { id: 'c', name: 'Pinky' },
  { id: 'd', name: 'Moro' },
];
const elos = { a: 1100, b: 1050, c: 1000, d: 950 };

async function loadModule() {
  vi.resetModules();
  vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-key');
  return import('./supabase.js');
}

describe('saveResults', () => {
  beforeEach(() => {
    insert.mockReset();
    failNext = false;
  });

  it('saves the top three and full ranking', async () => {
    insert.mockResolvedValue({ data: null, error: null });
    const { saveResults } = await loadModule();
    const result = await saveResults('  Arl  ', ranking, elos);

    expect(result.error).toBeNull();
    const row = insert.mock.calls[0][0];
    expect(row.player_name).toBe('Arl');
    expect(row.winner).toBe('Pineapple Lumps');
    expect(row.top_three).toHaveLength(3);
    expect(row.full_ranking).toHaveLength(4);
  });

  it('keeps names within the 40 character limit', async () => {
    insert.mockResolvedValue({ data: null, error: null });
    const { saveResults } = await loadModule();
    await saveResults('x'.repeat(60), ranking, elos);
    expect(insert.mock.calls[0][0].player_name).toHaveLength(40);
  });

  it('returns an error instead of hanging when the request throws', async () => {
    failNext = true;
    const { saveResults } = await loadModule();
    const result = await saveResults('Arl', ranking, elos);
    expect(result.error.message).toBe('Failed to fetch');
  });

  it('passes on errors from Supabase', async () => {
    insert.mockResolvedValue({ data: null, error: { message: 'new row violates check constraint' } });
    const { saveResults } = await loadModule();
    const result = await saveResults('Arl', ranking, elos);
    expect(result.error.message).toMatch(/check constraint/);
  });
});
