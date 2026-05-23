# 🍬 Sweet Ranker

A mobile-first lolly ranking app. Swipe head-to-head to find your ultimate favourites.
Built with React + Vite + Three.js + Framer Motion.

---

## Quick Start

### 1. Prerequisites
- Install **Node.js** (v18+): https://nodejs.org

### 2. Install dependencies
```bash
cd sweet-ranker
npm install
```

### 3. Add your lolly images
Copy your images from `C:\Users\64204\Desktop\Lollies` into:
```
sweet-ranker/public/lollies/
```
Then rename them exactly as listed below (removes spaces & special characters).

### 4. Run locally
```bash
npm run dev
```
Open http://localhost:5173 in your browser.

---

## Image Renaming Guide

Rename your files in `public/lollies/` to match these exact names:

| Original filename                      | Rename to                    |
|----------------------------------------|------------------------------|
| aliens.jpg                             | aliens.jpg                   |
| bananan.jpg                            | bananan.jpg                  |
| blacklicorice.jpg                      | blacklicorice.jpg            |
| Boysenberries_Cream.jpg                | boysenberry-creams.jpg       |
| ChocolateCoins_2.jpg                   | chocolate-coins.jpg          |
| Eskimos (1).jpg                        | eskimos.jpg                  |
| FabuliciousRaspberryTwister.png        | fabulicious.png              |
| fish.jpg                               | fish.jpg                     |
| Fruit-bursts.jpg                       | fruit-bursts.jpg             |
| Fruit-Jellies--Rainbow.jpg             | fruit-jellies-rainbow.jpg    |
| gaybacon.jpg                           | gaybacon.jpg                 |
| gloharts-new.jpg                       | gloharts-new.jpg             |
| GummiBears.jpg                         | gummy-bears.jpg              |
| hubba-bubba-grape-56g.jpg              | hubba-bubba.jpg              |
| jaffa.jpg                              | jaffa.jpg                    |
| jellybean.jpg                          | jellybean.jpg                |
| Jersey-Caramels.jpg                    | jersey-caramels.jpg          |
| licorice.jpg                           | licorice.jpg                 |
| lollies.jpg                            | lollies.jpg                  |
| mackintosh.jpg                         | mackintosh.jpg               |
| mandms.jpg                             | mandms.jpg                   |
| marshmallow.jpg                        | marshmallow.jpg              |
| milk_bottles_1.jpg                     | milk-bottles.jpg             |
| pineapplelumps.jpg                     | pineapple-lumps.jpg          |
| pods.jpg                               | pods.jpg                     |
| Raspberry_Drops.jpg                    | raspberry-drops.jpg          |
| smokers.jpg                            | smokers.jpg                  |
| snaked.jpg                             | snaked.jpg                   |
| sourcoke.jpg                           | sourcoke.jpg                 |
| spearmint.jpg                          | spearmint.jpg                |
| tangysticks.png                        | tangysticks.png              |
| Teeth.jpg                              | teeth.jpg                    |
| tntlollies.jpg                         | tnt-lollies.jpg              |
| wertersorig.jpg                        | werthers.jpg                 |

---

## Saving Results (Supabase — Free)

### Step 1: Create a free Supabase account
Go to https://supabase.com and create a new project.

### Step 2: Create the rankings table
In your Supabase dashboard → **SQL Editor**, run:

```sql
create table rankings (
  id            uuid default gen_random_uuid() primary key,
  player_name   text not null,
  results       jsonb not null,
  total_matches integer,
  submitted_at  timestamptz default now()
);

alter table rankings enable row level security;

create policy "public insert"
  on rankings for insert
  with check (true);

create policy "public read"
  on rankings for select
  using (true);
```

### Step 3: Get your API keys
Go to **Settings → API** in your Supabase project.
Copy the **Project URL** and **anon/public** key.

### Step 4: Create your .env file
In the `sweet-ranker/` folder, create a file called `.env`:
```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key-here
```

### Step 5: Restart the dev server
```bash
npm run dev
```

Now every completed ranking session will be saved to your Supabase table.
View results at: **Supabase → Table Editor → rankings**

---

## Deploying to Vercel (Free)

### Option A: CLI (recommended)
```bash
npm install -g vercel
vercel
```
Follow the prompts. Add your env vars when asked, or paste them in the Vercel dashboard under **Settings → Environment Variables**.

### Option B: GitHub + Vercel dashboard
1. Push your project to a GitHub repo
2. Go to https://vercel.com, import the repo
3. Add your env vars in the Vercel dashboard
4. Deploy!

---

## Customising

### Change the product list
Edit `src/data/products.js` — add, remove, or rename products.
Update `TOTAL_MATCHES` if you change the number of products significantly.

### Change number of rounds
In `src/data/products.js`, adjust:
```js
export const TOTAL_MATCHES = Math.ceil(PRODUCTS.length * 2.5);
```
More = better ranking accuracy but longer session.

### Add or change themes
Edit the `THEMES` array in `src/data/products.js`.
Each theme needs: `name`, `bg`, `accent`, `border`, `text`, `card`, `btnBg`.

### Change music BPM or melody
Edit `src/lib/music.js`. Adjust `BPM` at the top.

---

## File Structure

```
sweet-ranker/
├── public/
│   └── lollies/          ← Put your images here
├── src/
│   ├── components/
│   │   ├── StarField.jsx  ← Three.js background
│   │   ├── SwipeCard.jsx  ← Draggable card
│   │   ├── WelcomeScreen.jsx
│   │   ├── SwipeScreen.jsx
│   │   └── ResultsScreen.jsx
│   ├── data/
│   │   └── products.js    ← Product list + themes
│   ├── lib/
│   │   ├── elo.js         ← Ranking algorithm
│   │   ├── supabase.js    ← Database client
│   │   └── music.js       ← Web Audio chiptune
│   ├── App.jsx            ← Main app + state
│   ├── index.css          ← Global styles
│   └── main.jsx           ← Entry point
├── index.html
├── package.json
├── vite.config.js
└── .env                   ← Create this (not committed)
```
