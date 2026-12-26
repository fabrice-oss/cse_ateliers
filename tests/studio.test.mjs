import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { handleMCP, handleEditor } from '../lib/studio/engine.mjs';
import { manage, catalog } from '../lib/studio/catalog.mjs';
import { bucket } from '../lib/studio/storage.mjs';
let tmp;
before(async () => {
  assert.notEqual(process.env.NODE_ENV, 'production');
  tmp = await mkdtemp(join(tmpdir(), 'studio-unit-'));
  process.env.STUDIO_TEST_DIR = tmp;
});
after(async () => {
  if (tmp) await rm(tmp, { recursive: true, force: true });
});
async function rpc(method, params) {
  const res = await handleMCP(
    new Request('http://localhost/api/studio/mcp', {
      method: 'POST',
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    }),
  );
  return (await res.json()).result;
}
async function tool(name, args = {}) {
  const res = await rpc('tools/call', { name, arguments: args });
  if (res.isError) throw Error(res.content[0].text);
  return JSON.parse(res.content[0].text);
}
test('Les 10 outils partagent le stockage des deux éditeurs', async () => {
  assert.equal((await rpc('tools/list')).tools.length, 10);
  const init = await tool('create_bd_film', { name: 'Essai privé' });
  const key = init.film_id;
  const bytes = await readFile('lib/studio/ui/assets/bd2.webp');
  const im = await tool('import_bd_illustration', {
    film_id: key,
    expected_revision: init.revision,
    image_base64: bytes.toString('base64'),
  });
  assert.deepEqual((await bucket.get('bd/images/' + im.image)).body, bytes);
  const req = {
    film_id: key,
    expected_revision: im.revision,
    operations: [
      {
        op: 'update',
        index: 1,
        scene: { duration: 7, z2: 125, bubbles: [{ text: 'Stop !' }] },
      },
    ],
  };
  const next = await tool('edit_bd_film', req);
  await assert.rejects(tool('edit_bd_film', req), /Conflit/);
  const path = '/bd/films/' + key;
  const saved = await handleEditor(new Request('http://localhost'), path);
  assert.equal(saved.headers.get('etag'), next.revision);
  const film = await saved.json();
  assert.equal(film.scenes[0].bubbles[0].text, 'Stop !');
  film.name = 'Modification depuis le navigateur';
  const put = () =>
    handleEditor(
      new Request('http://localhost', {
        method: 'PUT',
        headers: { 'if-match': next.revision },
        body: JSON.stringify(film),
      }),
      path,
    );
  assert.equal((await put()).status, 200);
  assert.equal((await put()).status, 409);
  assert.equal((await tool('get_bd_film', { film_id: key })).name, film.name);
  await assert.rejects(tool('get_bd_film', { film_id: '../' }));
});
test('Conservation des montages classiques et corbeille réversible', async () => {
  const { id } = await manage({
    action: 'create',
    mode: 'classic',
    title: 'Film A',
  });
  const params = { project_id: id };
  const first = await tool('get_project', params);
  const next = await tool('edit_project', {
    ...params,
    expected_revision: first.revision,
    operations: [{ op: 'rename', name: 'Film B' }],
  });
  assert.equal(next.project.name, 'Film B');
  await tool('restore_previous_project', {
    ...params,
    expected_revision: next.revision,
  });
  const original = (await catalog()).find((f) => f.id === id);
  assert.equal(original.name, 'Film A');
  const copy = await manage({ ...original, action: 'copy', title: 'Film C' });
  assert.notEqual(copy.id, id);
  await manage({ ...original, action: 'archive' });
  await assert.rejects(tool('get_project', params));
  const deleted = (await catalog()).find((f) => f.id === id);
  assert.equal(deleted.archived, true);
  await manage({ ...deleted, action: 'restore' });
  assert.equal((await tool('get_project', params)).project.name, 'Film A');
  assert.equal(
    (await tool('get_project', { project_id: copy.id })).project.name,
    'Film C',
  );
});
