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
test('Un mois calendaire, fin de mois et année bissextile', () => {
  assert.equal(lastDay('2026-12-19'), '2027-01-18');
  assert.equal(lastDay('2027-01-31'), '2027-02-28');
  assert.equal(lastDay('2024-01-31'), '2024-02-29');
  assert.equal(lastDay('2027-02-01'), '2027-02-28');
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
import { remainingDays } from '../lib/portal/model';
test('Décompte inclusif, changement d’heure et expiration', () => {
  assert.equal(remainingDays('2027-01-18', '2026-12-19'), 31);
  assert.equal(remainingDays('2027-03-29', '2027-03-27'), 3);
  assert.equal(remainingDays('2027-01-18', '2027-01-18'), 1);
  assert.equal(remainingDays('2027-01-18', '2027-01-19'), 0);
});
test('Les périodes distinctes sont inclusives et indépendantes', () => {
  const s = {
    ...session,
    separate: true,
    workshopFrom: '2027-01-31',
    workshopUntil: '2027-02-05',
  };
  for (const [day, docs, workshops] of [
    ['2027-01-30', true, false],
    ['2027-01-31', true, true],
    ['2027-02-01', false, true],
    ['2027-02-05', false, true],
    ['2027-02-06', false, false],
  ] as const) {
    assert.equal(active(s, day), docs);
    assert.equal(active(s, day, true), workshops);
  }
});
test('La fermeture individuelle et générale reste effective pour chaque espace', () => {
  const s = { ...session, separate: true };
  const day = '2027-01-20';
  assert(!active({ ...s, resourcesEnabled: false }, day));
  assert(active({ ...s, resourcesEnabled: false }, day, true));
  assert(!active({ ...s, workshopsEnabled: false }, day, true));
  assert(active({ ...s, workshopsEnabled: false }, day));
  assert(!active({ ...s, open: false }, day, true));
  assert(active(session, day, true));
  assert(!active(session, '2027-02-01', true));
});

import { galleryFiles } from '../lib/portal/model';
test('Ordre personnalisé par session, sans éléments privés ou étrangers', () => {
  const s = {
    ...session,
    galleryOrder: ['secret', 'other', 'pdf', 'calendar'],
  };
  const participant = view(state, s);
  assert.deepEqual(participant.sessions[0].galleryOrder, ['pdf', 'calendar']);
  assert.deepEqual(
    galleryFiles(participant.nodes, participant.sessions[0]).map((f) => f.id),
    ['calendar', 'root'],
  );
  assert.deepEqual(
    galleryFiles(participant.nodes, participant.sessions[0], 'root').map(
      (f) => f.id,
    ),
    ['pdf', 'file'],
  );
});

test('Galerie par dossier, sous-dossier et calendrier à la racine', () => {
  const nodes = [
    ...view(state, session).nodes,
    { id: 'sub', name: 'Annexes', parent: 'root' },
    { id: 'child', name: 'A.pdf', parent: 'sub', blob: 'file' },
    { id: 'top', name: 'B.pdf', parent: '', blob: 'file' },
  ];
  const ordered = {
    ...session,
    galleryOrder: ['root', 'calendar', 'pdf', 'sub', 'file'],
  };
  const ids = (folder = '') =>
    galleryFiles(nodes, ordered, folder).map((n) => n.id);
  assert.deepEqual(ids(), ['root', 'calendar', 'top']);
  assert.deepEqual(ids('root'), ['pdf', 'sub', 'file']);
  assert.deepEqual(ids('sub'), ['child']);
  assert.deepEqual(ids('teacher'), []);
});
