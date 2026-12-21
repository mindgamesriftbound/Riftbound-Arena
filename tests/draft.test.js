'use strict';
const assert=require('node:assert/strict');
global.window=global;for(const f of ['cards','catalog','voice-map','ratings'])require('../'+f+'.js');
const E=require('../engine'),D=require('../deck-code'),cards=CATALOG,legends=cards.filter(c=>c.type==='Legend'&&c.image);
function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const raw=new Map(DRAFT_RATINGS.cards.map(r=>[r.name,r]));
let runs=0,offers=0,repeat=0,forced=0;
for(const mode of Object.keys(E.MODES))for(const [i,l] of legends.entries())for(let k=0;k<4;k++){
 const rng=seeded(10000+i*100+k),d=new E.Draft(cards,legends,rng,mode),size=E.MODES[mode].sideSize;
 assert.equal(d.sideSize,size);assert.equal(new Set(d.battlefieldPlan.flat()).size,9);
 assert(d.battlefieldPlan.flat().every(id=>E.battlefieldAllowed(cards.find(c=>c.id===id))));
 d.choices=[l,...legends.filter(x=>x!==l).slice(0,2)];assert(d.pick(l.id,d.previewNext(l)));
 const allSeen=new Set();let steps=0;
 while(!d.complete){
   assert(++steps<60);assert(d.validOffer(d.choices),l.name+' '+mode+' '+d.deck.length);
   const bf=d.battlefieldDue,mand=d.mandatory;
   if(bf){assert([10,20,30].includes(d.deck.length));assert.deepEqual(d.choices.map(x=>x.id),d.battlefieldPlan[d.battlefields.length]);}
   else{
    const key=d.choices.map(c=>c.id).sort().join('|');if(allSeen.has(key))repeat++;allSeen.add(key);offers++;
    for(const c of d.choices){assert(raw.get(c.name).appearance>0);if(mode==='standard')assert.notEqual(raw.get(c.name).appearance,50);}
   }
   const side=!bf&&!mand&&d.sideboard.length<size&&(d.deck.length===40||(k%2===0&&d.deck.length%4===0));
   let opts=d.choices.filter(c=>d.canPick(c,side));assert(opts.length);
   if(!side&&!bf&&k===1&&!mand&&opts.some(c=>!E.matches(c,l)))opts=opts.filter(c=>!E.matches(c,l));
   if(mand){forced++;assert(opts.every(c=>E.matches(c,l)));assert(d.choices.every(c=>!d.canPick(c,true)))}
   const c=opts[Math.floor(rng()*opts.length)];assert(d.pick(c.id,d.previewNext(c,side),side));
   if(steps===12){const restored=E.Draft.restore(cards,legends,JSON.parse(JSON.stringify(d.snapshot())),rng);assert.deepEqual(restored.snapshot(),d.snapshot())}
 }
 assert.equal(d.deck.length,40);assert.equal(d.sideboard.length,size);assert.equal(d.battlefields.length,3);assert(d.chosen);d.runes=[6,6];assert(E.exportDeck(d).includes('Sideboard:'));assert(D.encodeRun(d,cards).length>60);runs++;
}
console.log({runs,offers,repeat,forced});
const rows=s=>s.split(',').flatMap(x=>{const [n,id]=x.trim().split(' ');return Array(+n).fill({id,set:id.split('-')[0],number:+id.split('-')[1]})});
const m=rows('6 OGN-042,6 OGN-089,3 OGN-045,3 OGN-058,3 OGN-095,3 OGN-103,3 OGN-116,3 SFD-069,3 VEN-066,2 OGN-043,2 OGN-073,2 OGN-087,2 OGN-119,2 UNL-036,2 UNL-042,1 OGN-093,1 OGN-105,1 OGN-255,1 OGN-280,1 SFD-043,1 SFD-045,1 SFD-216,1 UNL-063,1 UNL-087,1 UNL-205,1 RAD-038'),s=rows('2 SFD-080,2 VEN-040,2 VEN-061,1 OGN-066,1 OGN-067,1 UNL-054,1 RAD-041'),champ=rows('1 RAD-038')[0];
assert.equal(D.encode(m,s,champ),'CMAAAAAAAAAACAQAAAVFSAAAAMCQAABNHJPWO5ABAMAEKAIFABBAEBAAAAVUSV3XAICAAJBKAQCAAAC5NH7QDGACAMBQAKZN3AAQGBAAH5L42AIBAYACMAACAEBQAUACAUACQPIDAIAAAQSDAECAANQBAYACSAIGAATA');
assert(D.encode(m,[],champ).startsWith('C'));assert(D.encode(m,rows('4 OGN-001'),champ).startsWith('C'));
console.log('Export reference matches exactly.');
