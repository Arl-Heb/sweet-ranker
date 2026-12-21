// ─── Lolly Products ───────────────────────────────────────────────────────────
// Original photos live in /public/lollies/. The game loads the WebP copies made
// by `npm run images` (a 600px photo and a thumbnail). Credits are in CREDITS.md.
// Ids are kept in saved games, so a removed lolly's id is never reused.
// See "Adding a lolly" in README.md.

const LOLLIES = [
  { id:  1, name: 'Aliens',               image: '/lollies/aliens.jpg' },
  { id:  2, name: 'Banana Lollies',       image: '/lollies/bananan.jpg' },
  { id:  3, name: 'Black Licorice',       image: '/lollies/blacklicorice.jpg' },
  { id:  4, name: 'Boysenberry Creams',   image: '/lollies/boysenberry-creams.jpg' },
  { id:  5, name: 'Chocolate Coins',      image: '/lollies/chocolate-coins.jpg' },
  { id:  6, name: 'Eskimos',              image: '/lollies/eskimos.jpg' },
  { id:  7, name: 'Fabulicious Twister',  image: '/lollies/fabulicious.png' },
  { id:  8, name: 'Chocolate Fish',       image: '/lollies/fish.jpg' },
  { id:  9, name: 'Fruit Bursts',         image: '/lollies/Fruit-bursts.jpg' },
  { id: 10, name: 'Rainbow Fruit Jellies',image: '/lollies/fruit-jellies-rainbow.jpg' },
  { id: 11, name: 'Bacon Strips',         image: '/lollies/gaybacon.jpg' },
  { id: 12, name: 'Glo Hearts',           image: '/lollies/gloharts-new.jpg' },
  { id: 13, name: 'Gummi Bears',          image: '/lollies/gummy-bears.jpg' },
  { id: 14, name: 'Hubba Bubba Grape',    image: '/lollies/hubba-bubba.jpg' },
  { id: 15, name: 'Jaffas',              image: '/lollies/jaffa.jpg' },
  { id: 16, name: 'Jelly Beans',          image: '/lollies/jellybean.jpg' },
  { id: 17, name: 'Jersey Caramels',      image: '/lollies/Jersey-Caramels.jpg' },
  { id: 18, name: 'Licorice',             image: '/lollies/licorice.jpg' },
  { id: 19, name: 'Skittles',             image: '/lollies/lollies.jpg' },
  { id: 20, name: 'Mackintosh',           image: '/lollies/mackintosh.jpg' },
  { id: 21, name: "M&M's",               image: '/lollies/mandms.jpg' },
  { id: 22, name: 'Marshmallows',         image: '/lollies/marshmallow.jpg' },
  { id: 23, name: 'Milk Bottles',         image: '/lollies/milk-bottles.jpg' },
  { id: 24, name: 'Pineapple Lumps',      image: '/lollies/pineapple-lumps.jpg' },
  { id: 25, name: 'Pods',                 image: '/lollies/pods.jpg' },
  { id: 26, name: 'Raspberry Drops',      image: '/lollies/raspberry-drops.jpg' },
  { id: 27, name: 'Smokers',              image: '/lollies/smokers.jpg' },
  { id: 28, name: 'Snakes',               image: '/lollies/snaked.jpg' },
  { id: 29, name: 'Sour Cola',            image: '/lollies/sourcoke.jpg' },
  { id: 30, name: 'Spearmint Leaves',     image: '/lollies/spearmint.jpg' },
  { id: 31, name: 'Tangy Sticks',         image: '/lollies/tangysticks.png' },
  { id: 32, name: 'Teeth',               image: '/lollies/Teeth.jpg' },
  { id: 33, name: 'TNT Lollies',          image: '/lollies/tnt-lollies.jpg' },
  { id: 34, name: "Werther's Original",   image: '/lollies/werthers.jpg' },
  { id: 36, name: 'Jet Planes',           image: '/lollies/jet-planes.jpg' },
  { id: 37, name: 'Pinky',                image: '/lollies/pinky.jpg' },
  { id: 38, name: 'Perky Nana',           image: '/lollies/perky-nana.jpg' },
  { id: 40, name: 'Moro',                 image: '/lollies/moro.jpg' },
  { id: 41, name: 'Crunchie',             image: '/lollies/crunchie.jpg' },
  { id: 42, name: 'Peanut Slab',          image: '/lollies/peanut-slab.jpg' },
  { id: 46, name: 'Minties',              image: '/lollies/minties.jpg' },
  { id: 48, name: 'Fizzers',              image: '/lollies/fizzers.jpg' },
  { id: 49, name: 'Wicked Fizz',          image: '/lollies/wicked-fizz.jpg' },
  { id: 50, name: 'Clinkers',             image: '/lollies/clinkers.jpg' },
  { id: 51, name: 'Jelly Tip',            image: '/lollies/jelly-tip.jpg' },
  { id: 52, name: 'Hokey Pokey Lumps',    image: '/lollies/hokey-pokey-lumps.jpg' },
  { id: 53, name: 'Coconut Ice',          image: '/lollies/coconut-ice.jpg' },
  { id: 54, name: 'Russian Fudge',        image: '/lollies/russian-fudge.jpg' },
  { id: 55, name: 'Wizz Fizz Sherbet',    image: '/lollies/wizz-fizz.jpg' },
  { id: 56, name: 'Jelly Babies',         image: '/lollies/jelly-babies.jpg' },
  { id: 57, name: 'Pineapple Chunks',     image: '/lollies/pineapple-chunks.jpg' },
  { id: 58, name: 'Sour Worms',           image: '/lollies/sour-worms.jpg' },
  { id: 59, name: 'Scorched Almonds',     image: '/lollies/scorched-almonds.jpg' },
  { id: 62, name: 'Candyfloss',           image: '/lollies/candyfloss.jpg' },
  { id: 63, name: 'Cola Bottles',         image: '/lollies/cola-bottles.jpg' },
  { id: 64, name: 'Caramello Koala',      image: '/lollies/caramello-koala.jpg' },
  { id: 65, name: 'Cherry Ripe',          image: '/lollies/cherry-ripe.jpg' },
  { id: 66, name: 'Killer Pythons',       image: '/lollies/killer-pythons.jpg' },
  { id: 67, name: 'Red Frogs',            image: '/lollies/frogs-alive.jpg' },
  { id: 68, name: 'Freckles',             image: '/lollies/freckles.jpg' },
  { id: 69, name: 'Party Mix',            image: '/lollies/party-mix.jpg' },
  { id: 70, name: 'Sour Squirms',         image: '/lollies/sour-squirms.jpg' },
  { id: 71, name: 'Wine Gums',            image: '/lollies/wine-gums.jpg' },
  { id: 72, name: 'Crocodiles',           image: '/lollies/crocodiles.jpg' },
  { id: 73, name: 'Sour Feijoa Sweets',   image: '/lollies/sour-feijoa.jpg' },
  { id: 74, name: 'Milk Shakes',          image: '/lollies/milk-shakes.jpg' },
  { id: 75, name: 'Strawberries & Cream', image: '/lollies/strawberries-cream.jpg' },
  { id: 76, name: 'Kool Mints',           image: '/lollies/kool-mints.jpg' },
  { id: 77, name: 'Picnic',               image: '/lollies/picnic.jpg' },
  { id: 78, name: 'Twirl',                image: '/lollies/twirl.jpg' },
  { id: 79, name: 'Flake',                image: '/lollies/flake.jpg' },
  { id: 80, name: "Whittaker's Creamy Milk", image: '/lollies/creamy-milk.jpg' },
  { id: 81, name: 'Almond Gold',          image: '/lollies/almond-gold.jpg' },
  { id: 82, name: 'Sante',                image: '/lollies/sante.jpg' },
  { id: 83, name: 'Caramilk',             image: '/lollies/caramilk.jpg' },
  { id: 84, name: 'Coconut Rough',        image: '/lollies/coconut-rough.jpg' },
  { id: 85, name: 'Turkish Delight',      image: '/lollies/turkish-delight.jpg' },
  { id: 86, name: 'Freddo',               image: '/lollies/freddo.jpg' },
  { id: 87, name: 'Sour Patch Kids',      image: '/lollies/sour-patch-kids.jpg' },
  { id: 88, name: 'Chocolate Raspberries', image: '/lollies/chocolate-raspberries.jpg' },
  { id: 89, name: 'Peaches & Cream',      image: '/lollies/peaches-cream.jpg' },
  { id: 90, name: 'Mallowpuffs',          image: '/lollies/mallowpuffs.jpg' },
];

const webp = path => path.replace(/\.(jpe?g|png)$/i, '.webp');

// Anything that is mostly chocolate
const CHOCOLATE = new Set([5, 8, 15, 21, 24, 25, 37, 38, 40, 41, 42, 50, 51, 52, 59, 64, 65, 68, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 88, 90]);

// Loose pick-and-mix lollies, the kind you'd buy by the handful at the dairy
const DAIRY = new Set([1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 16, 17, 18, 22, 23, 26, 27, 28, 29, 30, 31, 32, 33, 36, 46, 48, 57, 58, 63, 66, 67, 72]);

// Lollies sold in a packet. Some classics come both ways, so they're in both.
const BAGGED = new Set([9, 17, 19, 20, 27, 34, 36, 46, 49, 53, 54, 55, 56, 57, 66, 67, 69, 70, 71, 72, 73, 74, 75, 76, 87, 89]);

// The ones every Kiwi grew up with
const CLASSICS = new Set([6, 8, 15, 17, 23, 24, 26, 28, 30, 36, 37, 38, 42, 46, 50, 51, 52, 53, 54, 57, 73, 80, 81, 90]);

export const PRODUCTS = LOLLIES.map(p => ({
  ...p,
  image: webp(p.image),
  thumb: webp(p.image).replace('/lollies/', '/lollies/thumbs/'),
  chocolate: CHOCOLATE.has(p.id),
  dairy: DAIRY.has(p.id),
  bagged: BAGGED.has(p.id),
  classic: CLASSICS.has(p.id),
}));

// Which lollies a game uses. `cover` is the lolly shown on the button.
export const GAMES = [
  { key: 'all',       label: 'Everything',     cover: 24, includes: () => true },
  { key: 'classics',  label: 'Kiwi classics',  cover: 37, includes: p => p.classic },
  { key: 'chocolate', label: 'Just chocolate', cover: 83, includes: p => p.chocolate },
  { key: 'dairy',     label: 'Dairy lollies',  cover: 18, includes: p => p.dairy },
  { key: 'bagged',    label: 'Bagged lollies', cover: 69, includes: p => p.bagged },
];

export function lolliesFor(gameKey) {
  const game = GAMES.find(g => g.key === gameKey) ?? GAMES[0];
  return PRODUCTS.filter(game.includes);
}

// ─── Pastel Colour Themes ──────────────────────────────────────────────────────
// bg:     CSS gradient string for the page background
// accent: main highlight colour (buttons, progress bar, border)
// border: lolly image frame border colour
// text:   dark readable text colour for this theme
// card:   card background colour
// btnBg:  semi-transparent button tint

export const THEMES = [
  {
    name:   'Cotton Candy',
    bg:     'linear-gradient(145deg, #FF7DC8 0%, #FFB0E8 30%, #E880FF 60%, #FF90D8 100%)',
    accent: '#FF1493',
    border: '#FF66CC',
    text:   '#4A0030',
    card:   'rgba(255,255,255,0.78)',
    btnBg:  'rgba(255,20,147,0.14)',
  },
  {
    name:   'Mint Choc Chip',
    bg:     'linear-gradient(145deg, #00FFAA 0%, #55FFD0 30%, #00EEC0 60%, #44FFBB 100%)',
    accent: '#009966',
    border: '#00FFAA',
    text:   '#003322',
    card:   'rgba(255,255,255,0.78)',
    btnBg:  'rgba(0,153,102,0.14)',
  },
  {
    name:   'Blueberry Swirl',
    bg:     'linear-gradient(145deg, #5599FF 0%, #88BBFF 30%, #7766FF 60%, #66AAFF 100%)',
    accent: '#1133EE',
    border: '#4488FF',
    text:   '#000E50',
    card:   'rgba(255,255,255,0.78)',
    btnBg:  'rgba(17,51,238,0.14)',
  },
  {
    name:   'Lemon Drop',
    bg:     'linear-gradient(145deg, #FFE600 0%, #FFF066 30%, #FFD800 60%, #FFEE55 100%)',
    accent: '#BB7700',
    border: '#FFCC00',
    text:   '#2A1800',
    card:   'rgba(255,255,255,0.82)',
    btnBg:  'rgba(187,119,0,0.14)',
  },
  {
    name:   'Grape Soda',
    bg:     'linear-gradient(145deg, #BB44FF 0%, #DD88FF 30%, #AA22EE 60%, #CC66FF 100%)',
    accent: '#7700CC',
    border: '#AA33FF',
    text:   '#1A0038',
    card:   'rgba(255,255,255,0.78)',
    btnBg:  'rgba(119,0,204,0.14)',
  },
  {
    name:   'Peach Rings',
    bg:     'linear-gradient(145deg, #FF7722 0%, #FFAA55 30%, #FF5500 60%, #FF9944 100%)',
    accent: '#CC2200',
    border: '#FF6622',
    text:   '#280800',
    card:   'rgba(255,255,255,0.82)',
    btnBg:  'rgba(204,34,0,0.14)',
  },
];

// Game lengths, as rounds per lolly still in the game. More rounds give a
// steadier ranking. Marking a lolly as never tried shortens the game.
export const LENGTHS = [
  { key: 'quick',    label: 'Quick',    perLolly: 1 },
  { key: 'standard', label: 'Standard', perLolly: 1.6 },
  { key: 'thorough', label: 'Thorough', perLolly: 2.5 },
];

export function roundsFor(lengthKey, lollyCount) {
  const length = LENGTHS.find(l => l.key === lengthKey) ?? LENGTHS[0];
  return Math.ceil(lollyCount * length.perLolly);
}

// Most people pick in about two seconds
const SECONDS_PER_ROUND = 2;

export function minutesFor(rounds) {
  return Math.max(1, Math.round((rounds * SECONDS_PER_ROUND) / 60));
}
