// Import only an explicit, reviewed snapshot. Never replace any film.
import { readFile } from 'node:fs/promises';
import { isDeepStrictEqual } from 'node:util';
import {
  commit,
  readFilm,
  bucket,
  preserveOriginal,
  filmKey,
  validId,
} from '../lib/studio/storage.mjs';
import { bdMime } from '../lib/studio/engine.mjs';
if (
  process.env.NODE_ENV === 'production' &&
  !process.argv.includes('--production')
)
  throw Error('Import de production non demandé.');
const root = '.tatwin-data/studio-originals/';
const rows = JSON.parse(await readFile(root + 'snapshot.json', 'utf8'));
const images = new Map();
for (const row of rows) {
  const mode = row.key.startsWith('classic/') ? 'classic' : 'bd';
  if (filmKey(mode, row.key.split('/').pop()) !== row.key || !row.etag)
    throw Error('Film incorrect');
  const old = await readFilm(row.key, true);
  if (old && !isDeepStrictEqual(old, row))
    throw Error('Un film a été modifié. Import interrompu avant écriture.');
  for (const scene of row.film.scenes) {
    if (!validId(scene.image)) continue;
    const bytes = await readFile(root + scene.image);
    images.set('bd/images/' + scene.image, {
      bytes,
      contentType: bdMime(bytes),
    });
  }
}
for (const [key, { bytes, contentType }] of images) {
  if (process.env.NODE_ENV === 'production') await preserveOriginal(key, bytes, contentType);
  else if (!(await bucket.get(key))) await bucket.put(key, bytes, { httpMetadata: { contentType } });
  const saved = await bucket.get(key);
  if (
    !saved ||
    !bytes.equals(Buffer.from(await new Response(saved.body).arrayBuffer()))
  )
    throw Error('Image non conforme');
}
for (const row of rows) {
  if (!(await readFilm(row.key, true))) await commit(row);
  if (!isDeepStrictEqual(row, await readFilm(row.key, true)))
    throw Error('Conflit pendant la migration');
}
console.log(
  rows.length,
  'films vérifiés,',
  images.size,
  'illustration(s) privée(s) vérifiée(s)',
);
