import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Supabase is optional — app works without it, results can still be copied
export const supabase     = (url && key) ? createClient(url, key) : null;
export const isConfigured = Boolean(supabase);


export async function saveResults(playerName, ranking, elos) {
  if (!supabase) {
    return { error: 'Supabase not configured — add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.' };
  }

  const rows = ranking.map((p, i) => ({
    rank:  i + 1,
    name:  p.name,
    score: elos[p.id],
  }));

  const { data, error } = await supabase.from('rankings').insert({
    player_name:  playerName,
    winner:       rows[0]?.name ?? '',
    top_three:    rows.slice(0, 3),
    full_ranking: rows,
  });

  return { data, error };
}
