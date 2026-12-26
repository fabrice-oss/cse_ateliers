import { randomUUID } from 'node:crypto';
import {
  readFile,
  writeFile,
  mkdir,
  rename,
  unlink,
  readdir,
} from 'node:fs/promises';
import postgres from 'postgres';

const id = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
export const validId = (value) => typeof value === 'string' && id.test(value);
export const filmKey = (mode, key) => {
  if (mode === 'classic' && key === 'main') return 'classic/main';
  if (!validId(key) || !['classic', 'bd'].includes(mode))
    throw Error('Identifiant incorrect.');
  return (mode === 'bd' ? 'bd/films/' : 'classic/') + key;
};
export const localDir = () =>
  process.env.STUDIO_TEST_DIR || process.cwd() + '/.tatwin-data/studio-local';
const cloud = () => process.env.NODE_ENV === 'production';
let conn;
function database() {
  const url = process.env.STUDIO_DATABASE_URL || process.env.QUIZ_DATABASE_URL;
  if (!url)
    throw Error('Stockage Studio non configuré');
  return (conn ??= postgres(url, {
    max: 2,
    prepare: false,
    ssl: 'require',
    idle_timeout: 10,
  }));
}
function filename(key) {
  if (!/^(?:bd\/films|classic)\/(?:main|[0-9a-f-]{36})$/.test(key))
    throw Error('Clé non valide');
  return localDir() + '/' + key.replaceAll('/', '_') + '.json';
}
async function optional(path) {
  try {
    return await readFile(path);
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
    return null;
  }
}
export async function readFilm(key, includeArchived = false) {
  let row;
  if (cloud()) {
    const sql = database();
    row = (await sql`select data from studio.films where key=${key}`)[0]?.data;
  } else {
    const raw = await optional(filename(key));
    row = raw ? JSON.parse(raw.toString()) : null;
  }
  return row && (!row.archived || includeArchived) ? row : null;
}
export async function listFilms(includeArchived = false) {
  let rows;
  if (cloud()) {
    const sql = database();
    rows = (await sql`select data - 'previous' as data from studio.films`).map(
      (r) => r.data,
    );
  } else {
    let files;
    try {
      files = await readdir(localDir());
    } catch (e) {
      if (e.code === 'ENOENT') return [];
      throw e;
    }
    rows = await Promise.all(
      files
        .filter((f) => f.endsWith('.json'))
        .map((f) => readFilm(f.slice(0, -5).replaceAll('_', '/'), true)),
    );
  }
  return rows
    .filter((r) => r && (includeArchived || !r.archived))
    .sort((a, b) => Date.parse(b.modified) - Date.parse(a.modified));
}
// All editors, including MCP, use the same compare-and-swap operation.
export async function commit(row, expected = null) {
  if (cloud()) {
    const sql = database();
    const result =
      expected === null
        ? await sql`insert into studio.films (key,data) values (${row.key},${sql.json(row)}) on conflict do nothing`
        : await sql`update studio.films set data=${sql.json(row)} where key=${row.key} and data->>'etag'=${expected}`;
    return result.count === 1;
  }
  const file = filename(row.key),
    lock = file + '.lock';
  await mkdir(localDir(), { recursive: true, mode: 0o700 });
  try {
    await writeFile(lock, '', { flag: 'wx', mode: 0o600 });
  } catch (e) {
    if (e.code === 'EEXIST') return false;
    throw e;
  }
  try {
    const old = await readFilm(row.key, true);
    if ((old?.etag ?? null) !== expected) return false;
    const tmp = file + '.' + randomUUID();
    await writeFile(tmp, JSON.stringify(row), { mode: 0o600, flag: 'wx' });
    await rename(tmp, file);
    return true;
  } finally {
    await unlink(lock);
  }
}
export function record(key, film, old) {
  return {
    key,
    film,
    modified: new Date().toISOString(),
    etag: randomUUID(),
    revision: (old?.revision ?? 0) + 1,
    ...(old && key.startsWith('classic/') ? { previous: old.film } : {}),
  };
}
// Original media are preserved separately from new uploads. Never overwrite them.
export async function preserveOriginal(key, bytes, mime) {
  const image = imageId(key);
  const sql = database();
  await sql`insert into studio.imported_images (id,bytes,mime) values (${image},${bytes},${mime}) on conflict (id) do nothing`;
}
async function imageStorage(key, method, bytes, type) {
  const secret = process.env.DOCS_SUPABASE_SECRET;
  if (!secret) throw Error('Stockage privé non configuré');
  const r = await fetch(
    'https://pjrtstqoylhivzdtfknz.supabase.co/storage/v1/object/tatwin-studio/' +
      key,
    {
      method,
      cache: 'no-store',
      redirect: 'error',
      headers: {
        apikey: secret,
        ...(secret.startsWith('eyJ')
          ? { Authorization: 'Bearer ' + secret }
          : {}),
        ...(type ? { 'Content-Type': type } : {}),
      },
      body: bytes,
    },
  );
  if (r.status === 404 && method === 'GET') return null;
  if (!r.ok) throw Error('Stockage privé indisponible.');
  return r;
}
function imageId(key) {
  const keyId = key.slice('bd/images/'.length);
  if (!key.startsWith('bd/images/') || !validId(keyId))
    throw Error('Image non valide');
  return keyId;
}
const etag = (o) => ({ etag: o.etag, httpEtag: '"' + o.etag + '"' });
export const bucket = {
  async list() {
    const rows = (await listFilms()).filter((o) =>
      o.key.startsWith('bd/films/'),
    );
    return {
      objects: rows.map((o) => ({
        key: o.key,
        uploaded: new Date(o.modified),
        ...etag(o),
        customMetadata: { name: o.film.name },
      })),
    };
  },
  async get(key) {
    if (key.startsWith('bd/films/')) {
      const row = await readFilm(key);
      return row ? { body: JSON.stringify(row.film), ...etag(row) } : null;
    }
    const image = imageId(key);
    if (cloud()) {
      const sql = database();
      const [original] = await sql`select bytes,mime from studio.imported_images where id=${image}`;
      if (original) return {
        body: original.bytes,
        httpMetadata: { contentType: original.mime },
        httpEtag: '"' + image + '"',
      };
      const res = await imageStorage(image, 'GET');
      return res
        ? {
            body: res.body,
            httpMetadata: { contentType: res.headers.get('content-type') },
            httpEtag: '"' + image + '"',
          }
        : null;
    }
    const bytes = await optional(localDir() + '/media/' + image);
    if (!bytes) return null;
    const contentType =
      bytes[0] === 137
        ? 'image/png'
        : bytes[0] === 255
          ? 'image/jpeg'
          : 'image/webp';
    return {
      body: bytes,
      httpMetadata: { contentType },
      httpEtag: '"' + image + '"',
    };
  },
  async head(key) {
    const obj = await this.get(key);
    await obj?.body?.cancel?.();
    return !!obj;
  },
  async put(key, bytes, opts) {
    if (key.startsWith('bd/films/')) {
      const row = record(key, JSON.parse(new TextDecoder().decode(bytes)));
      return (await commit(row, opts.onlyIf.etagMatches ?? null))
        ? etag(row)
        : null;
    }
    const image = imageId(key);
    if (cloud()) {
      const sql = database();
      if ((await sql`select id from studio.imported_images where id=${image}`).length) return null;
      await imageStorage(image, 'POST', bytes, opts.httpMetadata.contentType);
    } else {
      await mkdir(localDir() + '/media', { recursive: true, mode: 0o700 });
      try {
        await writeFile(localDir() + '/media/' + image, new Uint8Array(bytes), {
          flag: 'wx',
          mode: 0o600,
        });
      } catch (e) {
        if (e.code === 'EEXIST') return null;
        throw e;
      }
    }
    return etag({ etag: image });
  },
  async delete(key) {
    const image = imageId(key);
    if (cloud()) await imageStorage(image, 'DELETE');
    else await unlink(localDir() + '/media/' + image);
  },
};
