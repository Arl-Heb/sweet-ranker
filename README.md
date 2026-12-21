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
  player_name text not null check (char_length(player_name) between 1 and 40),
  winner text not null check (char_length(winner) <= 100),
  top_three jsonb not null check (jsonb_typeof(top_three) = 'array' and jsonb_array_length(top_three) <= 3),
  full_ranking jsonb not null check (jsonb_typeof(full_ranking) = 'array' and pg_column_size(full_ranking) < 16000)
);

alter table rankings enable row level security;

-- The browser uses the public anon key, so only allow adding rows, never reading or changing them
create policy "anyone can add a ranking" on rankings for insert to anon with check (true);
```

The checks stop anyone using the public key to store large or junk rows. If the table already exists, add them with:

```sql
alter table rankings
  add constraint player_name_length check (char_length(player_name) between 1 and 40),
  add constraint winner_length check (char_length(winner) <= 100),
  add constraint top_three_shape check (jsonb_typeof(top_three) = 'array' and jsonb_array_length(top_three) <= 3),
  add constraint full_ranking_size check (jsonb_typeof(full_ranking) = 'array' and pg_column_size(full_ranking) < 16000);
```

## Tests

`npm test` runs the tests. GitHub Actions runs them and a build on every push.

## How the matchups are picked

`src/lib/elo.js` makes sure every lolly appears a fair number of times before any of them gets extra rounds, prefers pairs with close ratings (those comparisons tell you the most), and never shows the same pair more than twice.

## Adding a lolly

1. Put the image in `public/lollies/` (about 600px square is plenty, since cards show it at 200px)
2. Add an entry to `PRODUCTS` in `src/data/products.js` with the next `id`, a `name` and the `image` path

The number of rounds updates automatically (2.5 times the number of lollies).
