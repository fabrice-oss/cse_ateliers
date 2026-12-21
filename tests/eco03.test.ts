import assert from 'node:assert/strict';
import test from 'node:test';
import { counts, sections, stage, cells } from '../app/ateliers/eco-03/model';

test('Les 7 sujets et les 7 observations restent associés à leur numéro', () => {
  const pages = sections({cell4:cells[4],channel4:'Action urgente',mark6:'Oui',example6:'Relevé signé'});
  assert.equal(counts.reduce((x,y)=>x+y),28);
  assert.match(pages[1].fields[0],/Signalement/);
  assert.match(pages[1].values[0],/Action urgente/);
  assert.match(pages[11].values[6],/Relevé signé/);
});
test('Le relevé partageable exclut le mandat et les observations', () => {
  const answers = {['w'+stage(3,0)+'-1']:'INTERNE', ['w'+stage(5,0)+'-0']:'PARTAGE',example1:'INTERNE'};
  const last=sections(answers).at(-1)!;
  assert.equal(last.values[0],'PARTAGE');
  assert(!JSON.stringify(last).includes('INTERNE'));
});
