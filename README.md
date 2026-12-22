I built Sweet Ranker to find out which Kiwi lolly is really your favourite, by picking between two at a time instead of trying to rank 82 at once. It's made with React, Vite and Three.js, and the ranking comes from an Elo rating and a Bradley-Terry model.

<p align="center">
<picture><source media="(max-width: 768px)" srcset="./readme/m-title.svg"><img src="./readme/title.svg" width="100%" align="top" alt="Sweet Ranker. Find your favourite Kiwi lolly."></picture>
<picture><source media="(max-width: 768px)" srcset="./readme/m-match.svg"><img src="./readme/match.svg" width="100%" align="top" alt="How it works: two lollies at a time, pick the one you'd rather eat, and your top list and tier list build themselves."></picture>
<picture><source media="(max-width: 768px)" srcset="./readme/m-about.svg"><img src="./readme/about.svg" width="100%" align="top" alt="About: the game, the maths behind the ranking, the extras, and what it is built with. The same details are written out below."></picture>
<picture><source media="(max-width: 768px)" srcset="./readme/m-stats.svg"><img src="./readme/stats.svg" width="100%" align="top" alt="Stats counted from the code: lollies, game types, unit tests, screen sizes tested, lines of code and commits."></picture>
</p>

# Sweet Ranker

Find out your favourite Kiwi lolly. You get two lollies at a time and pick the one you'd rather eat, and at the end they're sorted into your personal top list and tier list. Play with all 82, or a shorter game of Kiwi classics, just chocolate, dairy lollies (the loose pick-and-mix kind) or bagged lollies. A quick game of Kiwi classics takes about a minute.

- Pick a Quick, Standard or Thorough game
- Haven't tried one? Set it aside and the game gets shorter
- Undo a pick, or use the arrow keys (Backspace or Z undoes)
- A game in progress survives a refresh
- Share your top 10 as a picture, or copy it as text

Built with React, Vite and Three.js (for the floating candy background), with optional Supabase to save results. The background merges each candy into a single mesh and lowers its resolution on slow devices, and the photos are served as WebP with small thumbnails for lists. The chiptune music is generated in the browser with the Web Audio API, so there are no audio files.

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

`npm test` runs the unit tests. `npm run build` then `npm run test:e2e` plays through the game in a real browser at six screen sizes, from a small phone to a desktop, and fails if any writing is covered, cut off or off the side of the screen. GitHub Actions runs all of these on every push.

## How the matchups are picked

`src/lib/elo.js` keeps a running Elo rating (the system used for chess) to choose the next pair. It makes sure every lolly appears a fair number of times before any of them gets extra rounds, prefers pairs with close ratings (those comparisons tell you the most), and never shows the same pair more than twice.

## How the final ranking works

Elo depends on the order of the picks, so the final list comes from `src/lib/ranking.js` instead. It fits a Bradley-Terry model to every pick at once, which gives the same answer whatever order you made them in. Scores are shown on the Elo scale, where 1000 is average.

## Adding a lolly

1. Put a photo in `public/lollies/`: the lolly or its packet on a plain white background, about 600px square
2. Run `npm run images` to make the WebP photo and thumbnail the game loads
3. Add an entry to the list in `src/data/products.js` with the next unused `id`, a `name` and the original `image` path
4. Add its `id` to the game types it belongs in (`CHOCOLATE`, `DAIRY`, `BAGGED`, `CLASSICS`) in the same file
5. If the photo isn't yours, add where it came from to `public/lollies/CREDITS.md`

The number of rounds updates automatically (1, 1.6 or 2.5 times the number of lollies in the game, depending on the length).

## The pixel art at the top

`npm run readme` redraws the panels in `readme/` and recounts the stats from the code and the git history. Run it after adding lollies or tests so the numbers stay right. The lollies are drawn in code in `scripts/readme.mjs`, and the lettering is [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P), an open source font.

## Photo credits

Many of the lolly photos come from [Open Food Facts](https://world.openfoodfacts.org) under CC BY-SA 3.0. Each one is listed in [public/lollies/CREDITS.md](public/lollies/CREDITS.md).
