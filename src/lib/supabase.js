const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Supabase is optional — app works without it, results can still be copied
export const isConfigured = Boolean(url && key);

// The Supabase library is only downloaded when someone actually saves
let client = null;
async function getClient() {
  if (!client) {
    const { createClient } = await import('@supabase/supabase-js');
    client = createClient(url, key);
  }
  return client;
}


export async function saveResults(playerName, ranking, elos) {
  if (!isConfigured) {
    return { error: 'Supabase not configured — add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.' };
  }

  const rows = ranking.map((p, i) => ({
    rank:  i + 1,
    name:  p.name,
    score: elos[p.id],
  }));

  // A failed download or network error has to come back as an error too,
  // otherwise the results screen would say "saving" forever
  try {
    const supabase = await getClient();
    const { data, error } = await supabase.from('rankings').insert({
      player_name:  playerName.trim().slice(0, 40),
      winner:       rows[0]?.name ?? '',
      top_three:    rows.slice(0, 3),
      full_ranking: rows,
    });
    return { data, error };
  } catch (error) {
    return { error };
  }
}
