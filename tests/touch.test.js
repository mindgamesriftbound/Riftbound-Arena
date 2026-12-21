const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const scripts=source('app.js'),html=source('index.html');
const nodes={};
class Element{
 constructor(){this.children=[];this.classList={toggle(){}}}
 replaceChildren(){this.children=[]}
 append(...elements){this.children.push(...elements)}
 showModal(){this.open=true}close(){this.open=false}
}
for(const [,id] of html.matchAll(/ id="([^"]+)"/g)){assert(!nodes[id]);nodes[id]=new Element()}
const pointer={},actions=nodes['inspect-actions'],dialog=nodes.inspect;
let width=390,height=844;
const picks=[];
const ctx={ArenaArt:{assign(){}},document:{addEventListener:(k,cb)=>pointer[k]=cb,createElement:()=>new Element()},$:id=>nodes[id],Image:Element,matchMedia:q=>({get matches(){return q.includes('max-width')&&(width<=960||height<=540)}}),hidePreview(){},picking:false,run:{legend:{},canPick:()=>true},selectDraftCard:(c,el,s)=>picks.push(s),battlefieldArt:i=>i};
vm.createContext(ctx);vm.runInContext(source('touch.js'),ctx);
const c={type:'Unit',name:'Test',image:'test'};
for(const dimensions of [[320,568],[390,844],[844,390],[768,1024],[1024,768],[1920,1080]]){
 [width,height]=dimensions;pointer.pointerdown({pointerType:'mouse'});assert.equal(ctx.usePreview({}),width<=960||height<=540);
 pointer.pointerdown({pointerType:'touch'});assert(ctx.usePreview({}));ctx.inspectCard(c,{});assert(dialog.open);const before=picks.length;
 actions.children.at(-1).onclick();assert(!dialog.open);assert.equal(picks.length,before);
 ctx.inspectCard(c,{});actions.children[0].onclick();assert.equal(picks.at(-1),false);
 ctx.inspectCard(c,{},true);actions.children[0].onclick();assert.equal(picks.at(-1),true)
}
ctx.run.canPick=(c,s)=>s;ctx.inspectCard(c,{});assert.deepEqual(actions.children.map(x=>x.textContent),['Add to Sideboard','Close']);
ctx.run.canPick=(c,s)=>!s;ctx.inspectCard(c,{});assert.deepEqual(actions.children.map(x=>x.textContent),['Add to Deck','Close']);
ctx.inspectCard(c);assert.equal(actions.children.length,1);
const finish=scripts.match(/function renderFinish\(\).*/)[0];assert(!finish.includes('Export Deck'));assert(finish.includes('Confirm Runes'));assert(scripts.includes('exp.onclick=openExport'));
console.log('Touch and mouse preview logic passed, including cancellation, sideboard-only, main-only and rune controls.');
