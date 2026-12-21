import test from 'node:test';
import assert from 'node:assert/strict';
import { reserve, result, ratios, sections } from '../app/ateliers/eco-02/model';
test('Réserve en k€ avec seuil, décimales et saisie française', () => {
  assert.equal(reserve(800), 0);
  assert.equal(reserve(900), 0);
  assert.equal(result('1 900'), '260 k€');
  assert.equal(result('1 900,5'), '260,13 k€');
  assert.equal(result(''), '');
  assert.equal(result('abc'), '');
});
test('Ratios sur trois exercices et ordre de restitution', () => {
  assert.equal(ratios.length, 5);
  for (const row of ratios) assert.equal(row[2].length, 3);
  const parts = sections({ ratio0:'yes', ratio4:'yes', alt:'Essais', vote:'Favorable', signal0:'Dette', question0:'Échéances ?' });
  assert.match(parts[2].values[0], /2026 : 74,67 %/);
  assert.match(parts[2].values[1], /2026 : 1,88 %/);
  assert.equal(parts[3].values[0], 'Dette\nÉchéances ?');
  assert.equal(parts[5].values[4], 'Essais');
  assert.equal(parts[5].values[5], 'Favorable');
});
