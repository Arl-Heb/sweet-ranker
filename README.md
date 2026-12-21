# Sweet Ranker

Find out your favourite Kiwi lolly. You get two lollies at a time and swipe for the one you'd rather eat. After about 88 rounds, an Elo rating (the same system used for chess rankings) sorts all 35 into your personal top list.

Built with React, Vite and Three.js (for the star background), with optional Supabase to save results. The chiptune music is generated in the browser with the Web Audio API, so there are no audio files.

## Running it

```bash
npm install
npm run dev
```

Then open the address Vite prints (usually http://localhost:5173).

## Saving results (optional)

Without Supabase the app still works, and you can copy your results to the clipboard. To save rankings, copy `.env.example` to `.env`, fill in your project URL and anon key, and create the table:

```sql
create table rankings (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  player_name text not null check (char_length(player_name) <= 40),
  winner text not null,
  top_three jsonb not null,
  full_ranking jsonb not null
);

alter table rankings enable row level security;

-- The browser uses the public anon key, so only allow adding rows, never reading or changing them
create policy "anyone can add a ranking" on rankings for insert to anon with check (true);
```

## How the matchups are picked

`src/lib/elo.js` makes sure every lolly appears a fair number of times before any of them gets extra rounds, prefers pairs with close ratings (those comparisons tell you the most), and never shows the same pair more than twice.

## Adding a lolly

1. Put the image in `public/lollies/` (about 600px square is plenty, since cards show it at 200px)
2. Add an entry to `PRODUCTS` in `src/data/products.js` with the next `id`, a `name` and the `image` path

The number of rounds updates automatically (2.5 times the number of lollies).
