import assert from 'node:assert/strict';
import test from 'node:test';
import dossier from '../app/ateliers/lescar-2029/dossier.json';
import { prepare, type Answers } from '../app/ateliers/lescar-2029/model';

test('Lescar 2029 conserve les effectifs et les prévisions non communiquées', () => {
  assert.deepEqual(dossier.bdese[8].slice(1), ['110', '100', '88']);
  assert.equal(dossier.bdese[9][2], 'Non communiqué');
  assert.equal(prepare(dossier, {}).requests.length, 8);
});
test('L’avis distingue les notes de réunion, les réserves et le vote', () => {
  const a: Answers = {
    procedure: 'P',
    information: 'I',
    impact: 'E',
    alt1: 'A',
    alt2: 'B',
    follow: 'S',
    decision: 'Favorable avec réserves',
    reason: 'M',
    vote0: '2',
    vote1: '1',
    vote2: '0',
    'ask0-3': 'NOTE INTERNE',
  };
  for (let i = 0; i < 7; i++) a['axis' + i + '-0'] = 'Métier ' + i;
  assert.deepEqual(prepare(dossier, a).missing, ['réserves']);
  a.conditions = 'Condition';
  const result = prepare(dossier, a);
  assert.deepEqual(result.missing, []);
  assert(!result.opinion.values.join(' ').includes('NOTE INTERNE'));
  assert(result.opinion.values.join(' ').includes('Métier 6'));
  assert(
    prepare(dossier, { ...a, vote0: '-1' }).missing.includes(
      'résultat du vote',
    ),
  );
  assert(
    prepare(dossier, { ...a, alt2: 'A' }).missing.includes(
      'deux alternatives distinctes',
    ),
  );
});
