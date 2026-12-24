const assert=require('node:assert/strict');
global.window=global;for(const f of ['cards','catalog','voice-map','ratings'])require('../'+f);
const E=require('../engine'),legends=CATALOG.filter(c=>c.type==='Legend'&&c.image);
let seed=4821;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(const mode of Object.keys(E.MODES))for(const enabled of [false,true]){
 const d=new E.Draft(CATALOG,legends,rng,mode,5,enabled),limited=mode==='standard'||enabled;
 assert.equal(d.hasCopyLimit,limited);assert(d.pick(d.choices[0].id));
 const card=d.pool.find(c=>!E.matches(c,d.legend));
 d.deck=[card,card];if(d.sideSize)d.sideboard=[card];else d.deck.push(card);
 assert.equal(d.capped().has(card.name),limited);
 assert.equal(d.profileFor(d.legend,d.pool).entries.some(e=>e.card.name===card.name),!limited);
 d.choices=[card];assert.equal(d.canPick(card),!limited);
 d.choices=d.nextOffer();
 assert.equal(E.Draft.restore(CATALOG,legends,d.snapshot(),rng).hasCopyLimit,limited);
 const old=d.snapshot();delete old.copyLimit;assert.equal(E.Draft.restore(CATALOG,legends,old,rng).hasCopyLimit,mode==='standard');
 // Complete an actual run for each mode and setting.
 const full=new E.Draft(CATALOG,legends,rng,mode,5,enabled);
 while(!full.complete){const side=full.deck.length===40&&!full.battlefieldDue;const pick=full.choices.find(c=>full.canPick(c,side));assert(pick);assert(full.pick(pick.id,undefined,side));}
 assert.equal(full.deck.length,40);assert.equal(full.sideboard.length,full.sideSize);
 if(limited){const counts={};for(const c of [...full.deck,...full.sideboard]){counts[c.name]=(counts[c.name]||0)+1;assert(counts[c.name]<=3)}}
}
console.log('Three-copy limit passed in every mode, on/off, offer filtering, pick validation, completed runs and save compatibility.');
