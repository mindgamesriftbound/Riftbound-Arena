const assert=require('node:assert/strict');
global.window=global;for(const f of ['cards','catalog','ratings'])require('../'+f);
global.ArenaEngine=require('../engine');
class El{
 constructor(tag){this.tag=tag;this.children=[];this.className='';this.dataset=new Proxy({}, {set:(o,k,v)=>{o[k]=String(v);return true}});this.attrs={};this.style={setProperty(){}};this.textContent='';this.classList={toggle:(s,v)=>{let set=new Set(this.className.split(' ').filter(Boolean));if(v)set.add(s);else set.delete(s);this.className=[...set].join(' ')},add:s=>this.classList.toggle(s,true),contains:s=>this.className.split(' ').includes(s)}}
 append(...xs){this.children.push(...xs)}
 replaceChildren(...xs){this.children=xs}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(){}
 matches(sel){if(sel===':focus-visible')return false;if(sel.startsWith('.'))return this.classList.contains(sel.slice(1));const m=sel.match(/^\[data-([^\]]+)\]$/);return !!m&&Object.hasOwn(this.dataset,m[1])}
 querySelectorAll(sel){const list=[];for(const c of this.children)if(c instanceof El){if(c.matches(sel))list.push(c);list.push(...c.querySelectorAll(sel))}return list}
}
global.document={createElement:t=>new El(t),createTextNode:t=>t};
global.ArenaArt={assign(img,url){assert(url);img.src=url}};
for(const f of ['hidePreview','showPreview','positionPreview','inspectCard','screen'])global[f]=()=>{};
global.card=(c,select)=>{assert(select);const b=new El('button');b.className='card';b.onclick=()=>{throw Error('attempted a real draft pick')};return b};
for(const f of ['strength-guide','balanced-guide','synergy-guide','practice-guide'])require('../'+f);
const panel=new El('main'),find=s=>panel.querySelectorAll(s);
renderStrengthGuide(panel);assert.equal(find('.strength-example').length,48);assert.equal(find('.strength-category').length,12);
let big=find('.strength-category').find(x=>x.children[0].textContent==='Big Units');big.onclick();assert.equal(find('.strength-example').filter(x=>x.classList.contains('highlighted')).length,5);
let gear=find('.strength-category').find(x=>x.children[0].textContent==='Gear Removal');gear.onclick();assert.equal(panel.children.at(-1).querySelectorAll('.strength-example').filter(x=>x.classList.contains('highlighted')).length,6);
renderBalancedGuide(panel);assert.equal(find('.balanced-empty').length,40);for(const b of find('.balanced-legend')){b.onclick();assert.equal(find('.balanced-filled').length,40)}find('.balanced-reset')[0].onclick();assert.equal(find('.balanced-empty').length,40);
renderSynergyGuide(panel);assert.equal(find('.synergy-card').length,36);assert.equal(find('.synergy-avoid').length,3);assert.equal(find('.synergy-okay').length,3);
renderPracticeGuide(panel);const allDomains=new Set();let prev='';
for(let n=0;n<60;n++){
 const buttons=find('.card');assert.equal(buttons.length,3);const cards=buttons.map(b=>CATALOG.find(c=>c.id===b.dataset.cardId));assert(cards.every(c=>c&&!c.signature&&['Unit','Spell','Gear'].includes(c.type)&&!c.domains.includes('Colorless')));
 const strengths=cards.map(c=>ArenaEngine.rating(c,null).strength),key=cards.map(c=>c.id).sort().join('|');assert.notEqual(key,prev);assert(Math.max(...strengths)-Math.min(...strengths)<=ArenaEngine.SETTINGS.maxSpread);prev=key;cards.forEach(c=>c.domains.forEach(d=>allDomains.add(d)));buttons[n%3].onclick();
}
assert.equal(allDomains.size,6);renderModesGuide(panel);assert.equal(find('.game-mode-panel').length,3);
console.log('Guide passed: 48 strength cards, category highlights, three 40-card decks, 36 synergy cards, 60 practice picks across six domains and three game modes.');
