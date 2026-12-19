import assert from 'node:assert/strict';
import test from 'node:test';
import {
  active,
  view,
  space,
  copyTree,
  usage,
  type Session,
  type State,
} from '../lib/portal/model';
const session: Session = {
  id: 's',
  company: 'A',
  site: '',
  count: '',
  title: 'CSE',
  provider: 'FORMOZ',
  workshops: [],
  grants: ['root', 'secret'],
  code: 'private',
  from: '2027-01-01',
  until: '2027-01-31',
  open: true,
  downloads: true,
};
const state: State = {
  rev: 1,
  sessions: [session, { ...session, id: 'b', company: 'B' }],
  nodes: [
    { id: 'root', owner: 's', name: 'Commun', parent: '' },
    {
      id: 'pdf',
      name: 'Guide.pdf',
      owner: 's',
      parent: 'root',
      blob: 'object',
    },
    {
      id: 'file',
      name: 'Grille.xlsx',
      owner: 's',
      parent: 'root',
      blob: 'object2',
    },
    { id: 'other', name: 'Autre', parent: '' },
    { id: 'teacher', name: 'Privé', owner: 's', parent: 'root', private: true },
    {
      id: 'secret',
      name: 'Corrigé.pdf',
      owner: 's',
      parent: 'teacher',
      blob: 'secretObject',
    },
  ],
};
test('Partage hérité sauf dossiers privés, même avec un ancien partage explicite', () => {
  const data = view(state, session);
  assert.deepEqual(
    data.nodes.map((n) => n.id),
    ['root', 'pdf', 'file'],
  );
  assert.equal(data.sessions.length, 1);
  assert.equal(data.sessions[0].code, '');
  assert.equal(data.nodes[1].blob, 'file');
  assert.equal(view(state, state.sessions[1]).nodes.length, 0);
});
test('Aperçu uniquement', () =>
  assert.deepEqual(
    view(state, { ...session, downloads: false }).nodes.map((n) => n.id),
    ['root', 'pdf'],
  ));
test('Bornes incluses, fermeture prioritaire', () => {
  for (const day of ['2027-01-01', '2027-01-31']) assert(active(session, day));
  for (const day of ['2026-12-31', '2027-02-01']) assert(!active(session, day));
  assert(!active({ ...session, open: false }, '2027-01-12'));
});
import { lastDay } from '../lib/portal/model';
test('Deux mois calendaires, fin de mois et année bissextile', () => {
  assert.equal(lastDay('2026-12-19'), '2027-02-18');
  assert.equal(lastDay('2026-12-31'), '2027-02-28');
  assert.equal(lastDay('2023-12-31'), '2024-02-29');
  assert.equal(lastDay('2027-02-01'), '2027-03-31');
  assert.equal(lastDay('2027-02-29'), '');
});
test('Copies de la bibliothèque isolées et sans double comptage', () => {
  const data = structuredClone(state);
  data.nodes.push(
    { id: 'ref', parent: 'other', name: 'modèle', blob: 'doc', size: 25 },
    { id: 'hidden', private: true, name: 'privé', parent: 'other' },
  );
  let i = 0;
  const uid = () => String(++i);
  assert.equal(copyTree(data.nodes, 'root', 'b', '', uid), false);
  assert.equal(copyTree(data.nodes, 'other', 'b', '', uid), true);
  assert.equal(copyTree(data.nodes, 'other', 's', '', uid), true);
  assert.equal(usage(data.nodes), 25);
  const b = view(data, data.sessions[1]);
  assert.deepEqual(
    b.nodes.map((n) => n.name),
    ['Autre', 'modèle'],
  );
  assert(
    !b.nodes.some((n) => space(data.nodes, 's').some((x) => x.id === n.id)),
  );
});
