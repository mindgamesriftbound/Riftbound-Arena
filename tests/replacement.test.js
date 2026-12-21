const assert=require('node:assert/strict');
global.window=global;for(const f of ['cards','catalog','voice-map','ratings'])require('../'+f);
const E=require('../engine'),legends=CATALOG.filter(c=>c.type==='Legend');
let seed=17;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
let successes=0,empty=0,forced=0;
for(const mode of Object.keys(E.MODES))for(let k=0;k<20;k++){
 let d=new E.Draft(CATALOG,legends,rng,mode),fields=new Set();
 while(!d.complete){
  if(d.battlefieldDue)for(const c of d.choices){assert(!fields.has(c.id));fields.add(c.id)}
  const original=d.choices.slice();
  for(const [i,c] of original.entries()){
   const before=d.choices.slice(),next=d.replaceCard(c.id);
   if(!next){empty++;assert.deepEqual(before,d.choices);continue}
   successes++;assert.equal(next.type,c.type);assert(!original.includes(next));assert(d.validOffer(d.choices));
   if(d.battlefieldDue){assert(!fields.has(next.id));fields.add(next.id);assert(E.battlefieldAllowed(next))}
   for(let j=0;j<3;j++)if(j!==i)assert.equal(d.choices[j],before[j]);
   if(d.legend&&!d.battlefieldDue){assert(!d.capped().has(next.name));assert(d.pool.includes(next))}
  }
  if(d.battlefieldDue||d.deck.length===7||!d.legend){
   const snap=JSON.parse(JSON.stringify(d.snapshot()));d=E.Draft.restore(CATALOG,legends,snap,rng);assert.deepEqual(d.snapshot(),snap);
  }
  const side=d.deck.length===40;
  if(d.mandatory)forced++;
  const available=d.choices.filter(c=>d.canPick(c,side));
  const pick=available.find(c=>!E.matches(c,d.legend))||available[0];
  assert(d.pick(pick.id,d.previewNext(pick,side),side))
 }
 assert.equal(d.deck.length,40);assert.equal(d.battlefields.length,3);assert(d.chosen);
}
console.log({successes,empty,forced});
