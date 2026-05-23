// ─── Lolly Products ───────────────────────────────────────────────────────────
// Images live in /public/lollies/ — rename your files to match these exactly.
// See README.md for the full renaming guide.

export const PRODUCTS = [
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
  { id: 35, name: 'Arleia',              image: '/lollies/Arleia.png' },
];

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

// How many head-to-head rounds before showing results
// ~2.5× the product count gives a good ranking without being too long
export const TOTAL_MATCHES = Math.ceil(PRODUCTS.length * 2.5);
