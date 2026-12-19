import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  fresh,
  library,
  target,
  due,
  review,
  type Entry,
} from '../app/ateliers/mon-cse-2027/programme';
test('Les trois effectifs démarrent sans activité et utilisent les rythmes supplétifs', () => {
  for (const size of [0, 1, 2]) {
    const p = { ...fresh(), size, agreement: 'Non' };
    assert.equal(p.items.length, 0);
    assert.equal(target(p), [12, 6, 12][size]);
    const keys = library(p).map((c) => c.key);
    for (const key of ['c0', 'c1', 'c2', 'two', 'budget', 'asc'])
      assert.equal(keys.includes(key), size > 0);
    assert.ok(keys.includes('du'));
    assert.ok(!keys.includes('cssct'));
    assert.ok(
      library({ ...p, commission: 'Oui' }).some((c) => c.key === 'cssct'),
    );
  }
});
test('Chaque thème a son échéance, indépendamment des réunions', () => {
  const p = {
    ...fresh(),
    size: 1,
    agreement: 'Non',
    consult: 'Oui',
    cycles: ['2', '3', '2'],
    years: ['2025', '2026', ''],
  };
  assert.deepEqual(
    [0, 1, 2].map((i) => due(p, i)),
    [true, false, null],
  );
  assert.equal(target(p), 6);
  assert.equal(target({ ...p, agreement: 'Oui', meetings: '4' }), 0);
});
test('Réunions SSCT incluses et préparatoires exclues. La répartition reste contrôlée.', () => {
  const p = {
    ...fresh(),
    size: 1,
    agreement: 'Non',
    items: Array.from(
      { length: 7 },
      (_, i) =>
        ({
          key: i === 6 ? 'prep' : i < 4 ? 'ssct' : 'ord',
          month: (i * 2) % 12,
        }) as Entry,
    ),
  };
  const rows = review(p);
  assert.match(rows[0].detail, /^6 /);
  assert.equal(rows[1].status, 0);
  assert.equal(rows[2].status, 0);
  assert.equal(rows[3].status, 1);
  p.items[1].month = 0;
  assert.equal(review(p)[1].status, 1);
});
import { validPlan } from '../app/ateliers/mon-cse-2027/programme';
import { buildReport } from '../app/ateliers/mon-cse-2027/rapport';
test('Calendrier autonome, échéances et PDF 2028', () => {
  const p = {
    ...fresh(),
    size: 1,
    consult: 'Oui',
    year: 2028,
    years: ['2025', '', ''],
    cycles: ['3', '', ''],
    items: [
      { month: 1, day: '29', name: 'Test', key: 'test', id: 'a' } as Entry,
    ],
  };
  assert.equal(due(p, 0), true);
  assert.equal(due({ ...p, year: 2027 }, 0), false);
  assert(validPlan(p));
  assert(!validPlan({ ...p, year: 2029 }));
  assert.equal(buildReport(p).getNumberOfPages(), 2);
});
