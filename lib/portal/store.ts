import 'server-only';
import { readFile, writeFile, rename, unlink, mkdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import type { State } from './model';
const dir = process.cwd() + '/.tatwin-data/';
const key = process.env.DOCS_SUPABASE_SECRET;
export const cloud = !!key;
const table = '/rest/v1/tatwin_portal?id=eq.1';
const bucket = '/storage/v1/object/tatwin-documents/';
async function rest(path: string, method = 'GET', body?: BodyInit) {
  const r = await fetch('https://pjrtstqoylhivzdtfknz.supabase.co' + path, {
    method,
    cache: 'no-store',
    headers: {
      apikey: key!,
      ...(key?.startsWith('eyJ') ? { Authorization: 'Bearer ' + key } : {}),
      'Content-Type':
        path.startsWith('/rest') || method === 'DELETE'
          ? 'application/json'
          : 'application/octet-stream',
      Prefer: 'return=representation',
    },
    body,
  });
  if (!r.ok) throw Error('Storage ' + r.status);
  return r;
}
function local() {
  if (process.env.NODE_ENV === 'production')
    throw Error('Supabase non configuré');
}
export async function read(): Promise<State> {
  if (cloud) {
    const [data] = await (
      await rest(table + '&select=rev,nodes,sessions,admin_hash')
    ).json();
    if (!data) throw Error();
    return data;
  }
  local();
  try {
    return JSON.parse(await readFile(dir + 'state.json', 'utf8'));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
    return { rev: 0, nodes: [], sessions: [] };
  }
}
export async function save(state: State) {
  const rev = state.rev++;
  if (cloud)
    return (
      (
        await (
          await rest(table + '&rev=eq.' + rev, 'PATCH', JSON.stringify(state))
        ).json()
      ).length === 1
    );
  local();
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const lock = dir + 'writing';
  await writeFile(lock, '', { flag: 'wx' });
  try {
    if ((await read()).rev !== rev) return false;
    const temp = dir + randomUUID();
    await writeFile(temp, JSON.stringify(state), { mode: 0o600 });
    await rename(temp, dir + 'state.json');
    return true;
  } finally {
    await unlink(lock);
  }
}
export async function put(id: string, bytes: ArrayBuffer) {
  if (cloud) {
    await rest(bucket + id, 'POST', bytes);
    return;
  }
  local();
  await mkdir(dir, { recursive: true, mode: 0o700 });
  await writeFile(dir + id, new Uint8Array(bytes), { flag: 'wx', mode: 0o600 });
}
export async function remove(id: string) {
  if (cloud) {
    await rest(
      '/storage/v1/object/tatwin-documents',
      'DELETE',
      JSON.stringify({ prefixes: [id] }),
    );
    return;
  }
  local();
  await unlink(dir + id);
}
export async function content(id: string) {
  if (cloud) return (await rest(bucket + id)).body;
  local();
  return new Uint8Array(await readFile(dir + id));
}
