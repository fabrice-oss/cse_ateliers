import test from 'node:test';
import assert from 'node:assert/strict';
import { active, view, type Session } from '../lib/portal/model';
const s: Session = {
  id: 'team',
  code: 'TEAM2027',
  workshopCode: 'OLD2027',
  company: 'Test',
  title: '',
  provider: '',
  site: '',
  count: '',
  grants: [],
  downloads: true,
  open: true,
  separate: true,
  from: '2027-01-01',
  until: '2027-01-20',
  workshopFrom: '2027-01-10',
  workshopUntil: '2027-01-31',
  workshops: ['/ateliers/eco-01'],
};
test('Les deux cartes partagent la session et respectent leurs propres dates', () => {
  for (const [day, resources, workshops] of [
    ['01', true, false],
    ['10', true, true],
    ['20', true, true],
    ['31', false, true],
  ] as const) {
    const date = '2027-01-' + day;
    assert.equal(active(s, date), resources);
    assert.equal(active(s, date, true), workshops);
  }
  const data = view({ sessions: [s], nodes: [], rev: 0 }, s);
  assert.equal(data.sessions[0].code, '');
  assert.equal(data.sessions[0].workshopCode, undefined);
  assert.equal(s.code, 'TEAM2027');
});
