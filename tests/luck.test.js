global.window=global;
for(const f of ['cards','catalog','voice-map','ratings'])require('../'+f);
const E=require('../engine'),assert=require('node:assert/strict'),ls=CATALOG.filter(c=>c.type==='Legend');
let seed=777;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(const luck of [0,5,10]){
let high=0,total=0,caps=0;
for(const l of ls){
let d=new E.Draft(CATALOG,ls,rng,'standard',luck);d.choices=[l];assert(d.pick(l.id));
const counts={};
while(!d.complete){
assert(d.validOffer(d.choices));
const bf=d.battlefieldDue;
if(!bf)for(const x of d.choices){
assert((counts[x.name]||0)<3);assert.notEqual(DRAFT_RATINGS.cards.find(y=>y.name===x.name).appearance,50);
total++;if(E.rating(x,l).strength>=8)high++;
}
const side=!bf&&(d.deck.length===40||d.deck.length%5===1&&d.choices.some(x=>d.canPick(x,true)));
const c=d.choices.filter(x=>d.canPick(x,side)).sort((a,b)=>(counts[b.name]||0)-(counts[a.name]||0))[0];assert(c);
assert(d.pick(c.id,d.previewNext(c,side),side));
if(!bf){counts[c.name]=(counts[c.name]||0)+1;if(counts[c.name]===3){caps++;d=E.Draft.restore(CATALOG,ls,d.snapshot(),rng);assert.equal(d.luck,luck)}}
}
}
console.log({luck,high,total,caps,percent:100*high/total});
}
