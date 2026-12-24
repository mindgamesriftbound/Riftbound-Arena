const assert=require('node:assert/strict');
global.window=global;for(const f of ['cards','catalog','voice-map','ratings'])require('../'+f);
const E=require('../engine'),D=require('../deck-code'),legends=CATALOG.filter(c=>c.type==='Legend');
assert.equal(CATALOG.length,1095);assert.equal(CATALOG.filter(c=>c.set==='ogs').length,24);assert(ArenaCatalog.report(CATALOG).every(s=>s.count===s.expected));
const expected={'ogs-017-024':['ogs-018-024'],'ogs-019-024':['ogs-020-024','unl-192-219'],'ogs-021-024':['ogs-022-024'],'ogs-023-024':['ogs-024-024'],'unl-191-219':['ogs-020-024','unl-192-219']};
let seed=123;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(const [id,sigs] of Object.entries(expected)){
 const legend=legends.find(c=>c.id===id);assert(legend);
 for(const mode of ['standard','wild']){
  const pool=E.eligible(CATALOG,legend,mode);assert.deepEqual(pool.filter(c=>c.signature).map(c=>c.id).sort(),sigs.slice().sort());
  const d=new E.Draft(CATALOG,legends,rng,mode);d.choices=[legend];assert(d.pick(legend.id));
  while(!d.complete){const side=d.deck.length===40&&!d.battlefieldDue;const pick=d.choices.find(c=>d.canPick(c,side));assert(pick);assert(d.pick(pick.id,undefined,side));}
  assert(d.chosen);d.runes=[6,6];assert(D.encodeRun(d,CATALOG));assert(E.Draft.restore(CATALOG,legends,d.snapshot(),rng).complete);
 }
}
assert(CATALOG.filter(c=>c.set==='ogs'&&c.type!=='Legend').every(c=>E.rating(c,null)));
console.log('Proving Grounds: 24 cards, 4 Legends, exact signature ownership, 10 complete drafts and deck code exports passed.');
