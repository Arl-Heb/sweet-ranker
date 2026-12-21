// Makes the WebP copies the game loads: a 600px photo and a 240px thumbnail
// for each original in public/lollies. Run with `npm run images` after adding a photo.
import { readdirSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { join, parse } from 'node:path';
import sharp from 'sharp';

const dir = 'public/lollies';
const thumbs = join(dir, 'thumbs');
mkdirSync(thumbs, { recursive: true });

const originals = readdirSync(dir).filter(f => /\.(jpe?g|png)$/i.test(f));
let made = 0;

for (const file of originals) {
  const src = join(dir, file);
  const { name } = parse(file);
  const outputs = [
    [join(dir, `${name}.webp`), 600, 72],
    [join(thumbs, `${name}.webp`), 240, 70],
  ];
  for (const [out, size, quality] of outputs) {
    if (existsSync(out) && statSync(out).mtimeMs > statSync(src).mtimeMs) continue;
    await sharp(src)
      .flatten({ background: '#ffffff' })
      .resize(size, size, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality, effort: 6 })
      .toFile(out);
    made++;
  }
}

console.log(`${originals.length} photos, ${made} files written`);
