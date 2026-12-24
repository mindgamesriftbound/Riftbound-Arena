const assert=require('node:assert/strict');
const {groupLegends,createHallStore}=require('../hall');
global.window=global;
for(const f of ['cards','catalog','voice-map','ratings'])require('../'+f);
const E=require('../engine'),D=require('../deck-code');
const legends=CATALOG.filter(c=>c.type==='Legend');
const groups=groupLegends(legends);
assert.equal(legends.length,58);
assert.equal(new Set(groups.flatMap(g=>g.legends.map(c=>c.id))).size,58);
assert.deepEqual(groups.slice(0,2).map(g=>g.legends.length),[6,6]);
assert.deepEqual(groups.at(-1).legends.map(c=>c.name.split(',')[0]),['Akali','Jayce','Kennen']);
assert.equal(groups.at(-1).domains,null);
const data=new Map(),store=createHallStore({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)});
let seed=123;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function complete(id){
 const d=new E.Draft(CATALOG,legends,rng,'wild');d.choices=[legends.find(c=>c.id===id)];assert(d.pick(id));
 while(!d.complete){const side=d.deck.length===40&&!d.battlefieldDue;const pick=d.choices.find(c=>d.canPick(c,side));assert(pick);assert(d.pick(pick.id,undefined,side));}
 d.runes=[6,6];return d;
}
const a=complete('ogs-019-024'),b=complete('unl-191-219'),c=complete('ogs-019-024');
const current=JSON.stringify(c.snapshot());
assert(store.save(a));assert(store.save(b));assert(!store.save(c));
assert.equal(Object.keys(store.read()).length,2);
const saved=store.restore(a.legend.id,CATALOG,legends,E);
assert.deepEqual(saved.deck.map(x=>x.id),a.deck.map(x=>x.id));
assert.equal(D.encodeRun(saved,CATALOG),D.encodeRun(a,CATALOG));
assert.equal(JSON.stringify(c.snapshot()),current);
assert(store.save(c,true));
assert.equal(D.encodeRun(store.restore(c.legend.id,CATALOG,legends,E),CATALOG),D.encodeRun(c,CATALOG));
assert.equal(D.encodeRun(store.restore(b.legend.id,CATALOG,legends,E),CATALOG),D.encodeRun(b,CATALOG));
assert.throws(()=>store.save({complete:false}));
console.log('Hall: all 58 legends, final shared row, independent saves, separate Master Yi slots, replacement, and saved deck exports passed.');
