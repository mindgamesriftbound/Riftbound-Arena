// A Hall deck is an independent snapshot, never the active draft.
(function(root){
const KEY='riftbound-hall-of-legends-v1';
const domainOrder=['Fury','Calm','Mind','Body','Chaos','Order'];
const colors={Fury:'#bb494c',Calm:'#61a57b',Mind:'#6b9bd0',Body:'#d79855',Chaos:'#a77ad1',Order:'#d5b65f'};
const domainsOf=legend=>legend.domains.slice().sort((a,b)=>domainOrder.indexOf(a)-domainOrder.indexOf(b));
function groupLegends(legends){
 const pairs=new Map();
 for(const legend of legends){const domains=domainsOf(legend),key=domains.join(' / ');if(!pairs.has(key))pairs.set(key,{domains,legends:[]});pairs.get(key).legends.push(legend)}
 const groups=[...pairs.values()].sort((a,b)=>b.legends.length-a.legends.length||domainOrder.indexOf(a.domains[0])-domainOrder.indexOf(b.domains[0])||domainOrder.indexOf(a.domains[1])-domainOrder.indexOf(b.domains[1]));
 const singles=groups.filter(g=>g.legends.length===1).flatMap(g=>g.legends).sort((a,b)=>a.name.localeCompare(b.name));
 return [...groups.filter(g=>g.legends.length>1),...(singles.length?[{domains:null,legends:singles}]:[])];
}
function createHallStore(storage){
 function read(){const raw=storage.getItem(KEY);if(!raw)return {};const data=JSON.parse(raw);if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Could not read Hall of Legends');return data}
 function save(draft,replace=false){
  if(!draft?.complete||!draft.runes||!draft.legend)throw Error('Complete the draft and confirm your runes first.');
  const records=read(),id=draft.legend.id;
  if(records[id]&&!replace)return false;
  records[id]={snapshot:draft.snapshot()};
  storage.setItem(KEY,JSON.stringify(records));return true;
 }
 function restore(id,cards,legends,engine){
  const record=read()[id];if(!record)return null;
  const saved=engine.Draft.restore(cards,legends,record.snapshot);
  if(!saved?.complete||!saved.runes||saved.legend?.id!==id)throw Error('This saved deck could not be opened.');
  return saved;
 }
 return {read,save,restore};
}
if(typeof module!=='undefined'&&module.exports)module.exports={groupLegends,createHallStore,KEY};
if(typeof window==='undefined')return;
const make=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt)el.textContent=txt;return el};
function domainLabel(domains){
 const label=make('div','hall-domain-label');
 for(const d of domains){const dot=make('span','hall-domain-dot');dot.style.background=colors[d]||'#ad915f';label.append(dot)}
 label.append(document.createTextNode(domains.join(' & ')));return label;
}
const store=()=>createHallStore(root.localStorage);
root.saveHallDeck=function(draft,status){
 try{
  const hall=store();if(!hall.save(draft,false)){
   if(!confirm('Replace your saved Hall of Legends deck for '+draft.legend.name+'?')){status.textContent='Previous Hall deck kept.';return}
   hall.save(draft,true);
  }
  status.textContent='Saved to Hall of Legends.';
 }catch(err){status.textContent='Unable to save: '+(err.message||'browser storage unavailable.')}
};
root.openHall=function(){
 hidePreview();
 const grid=$('hall-grid'),count=$('hall-count'),status=$('hall-status');grid.replaceChildren();
 let records={},available=true;
 try{records=store().read()}catch{available=false}
 const legends=root.CATALOG.filter(c=>c.type==='Legend'&&c.image),savedCount=legends.filter(c=>records[c.id]).length;
 count.textContent=savedCount+' / '+legends.length+' Legends with saved decks';
 status.textContent=available?'Select a saved Legend to view its deck.':'Hall storage is unavailable in this browser.';
 for(const group of groupLegends(legends)){
  const section=make('section','hall-group'),row=make('div','hall-row');
  if(group.domains)section.append(domainLabel(group.domains));
  for(const legend of group.legends){
   const slot=make('div','hall-slot'),saved=!!records[legend.id],button=make('button','hall-card'+(saved?' hall-saved':''));
   button.type='button';button.setAttribute('aria-label',legend.name+(saved?' — view saved deck':' — no deck saved'));
   const img=make('img');img.alt=legend.name;img.loading='lazy';img.onerror=()=>{img.hidden=true;button.classList.add('hall-art-missing')};
   button.append(img,make('span','hall-card-name',legend.name));ArenaArt.assign(img,legend.image);
   if(saved){const badge=make('span','hall-saved-mark','★');badge.setAttribute('aria-label','Saved deck');button.append(badge)}
   button.onpointerenter=e=>showPreview(legend,e);button.onpointermove=positionPreview;button.onpointerleave=hidePreview;button.onblur=hidePreview;
   button.onclick=()=>{if(!saved){status.textContent='No Hall of Legends deck saved for '+legend.name+'.';return}try{const archived=store().restore(legend.id,cards,legends,ArenaEngine);if(!archived)throw Error('No saved deck found.');showCompletedDeck(archived,true)}catch(err){status.textContent=err.message||'Unable to open saved deck.'}};
   slot.append(button);if(!group.domains)slot.append(domainLabel(domainsOf(legend)));row.append(slot);
  }
  section.append(row);grid.append(section);
 }
 screen('hall');
};
})(typeof window!=='undefined'?window:globalThis);
