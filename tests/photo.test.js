const assert=require('node:assert/strict'),{photoRows,photoGroups,photoCounts}=require('../photo');
global.window=global;for(const f of ['cards','catalog','voice-map','ratings'])require('../'+f);
const E=require('../engine'),ls=CATALOG.filter(c=>c.type==='Legend');let n=0;
for(let a=0;a<=39;a++)for(let b=0;b<=39-a;b++){
 const groups=[a,b,39-a-b].filter(Boolean).map(x=>({items:Array(x)}));
 const {width,cols}=photoRows(groups);
 const h=groups.reduce((v,g)=>v+30+Math.ceil(g.items.length/cols)*(width*1039/744+8),0);
 assert(h<=580&&width>0&&(width+8)*cols<=1190);n++;
}
for(const mode of Object.keys(E.MODES))for(const l of ls){
 const d=new E.Draft(CATALOG,ls,Math.random,mode);d.choices=[l];d.pick(l.id);
 while(!d.complete){const side=d.deck.length===40;assert(d.pick(d.choices.find(c=>d.canPick(c,side)).id,undefined,side))}
 const groups=photoGroups(d.deck,d.chosen);assert.equal(groups.reduce((s,g)=>s+g.items.reduce((x,y)=>x+y.n,0),0),39);
 assert.equal(photoCounts(d.sideboard).reduce((x,y)=>x+y.n,0),d.sideSize);
 assert(photoCounts(d.sideboard).length*92+204+28<=1190);
}
console.log(n,'layouts and',ls.length*3,'drafts passed');
