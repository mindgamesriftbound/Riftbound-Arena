function photoRows(groups){
 let best={width:0};
 for(let cols=1;cols<=40;cols++){
  const rows=groups.reduce((sum,g)=>sum+Math.ceil(g.items.length/cols),0);
  const width=Math.floor(Math.min(150,1190/cols-8,((580-30*groups.length)/rows-8)*744/1039));
  if(width>best.width)best={width,cols};
 }
 return best;
}
function photoGroups(deck,chosen){
 const list=deck.slice(),at=list.findIndex(c=>c.id===chosen);
 if(at>=0)list.splice(at,1);
 return ['Unit','Spell','Gear'].map((type,i)=>{
 const entries=list.filter(c=>c.type===type);
 return {label:['Units','Spells','Gear'][i],count:entries.length,items:photoCounts(entries)}
 }).filter(g=>g.count);
}
function photoCounts(cards){
 const map=new Map();
 for(const c of cards){if(!map.has(c.id))map.set(c.id,{c,n:0});map.get(c.id).n++}
 return [...map.values()].sort((a,b)=>a.c.energy-b.c.energy||a.c.power-b.c.power||a.c.name.localeCompare(b.c.name));
}
if(typeof module!=='undefined')module.exports={photoGroups,photoRows,photoCounts};
function openPhoto(d,catalog){
 const modal=document.getElementById('photo'),root=document.getElementById('sheet');
 hidePreview();root.replaceChildren();
 const add=(parent,cls,text='')=>{const node=document.createElement('div');node.className=cls;node.textContent=text;parent.append(node);return node};
 function face(parent,c,width,n){
  const el=add(parent,'sheet-card');el.style.width=width+'px';el.title=c.name;
  const img=new Image();img.alt=c.name;img.loading='eager';
  img.onerror=()=>{el.replaceChildren();add(el,'sheet-missing',c.name);if(n)add(el,'sheet-qty','×'+n)};
  el.append(c.type==='Battlefield'?battlefieldArt(img):img);if(n)add(el,'sheet-qty','×'+n);ArenaArt.assign(img,c.image);
 }
 const chosen=d.deck.find(c=>c.id===d.chosen),header=add(root,'sheet-title');
 add(header,'sheet-name',chosen.name+' / '+d.legend.name);
 add(header,'sheet-brand','RIFTBOUND ARENA  ·  '+ArenaEngine.MODES[d.mode].name.toUpperCase());
 const left=add(root,'sheet-left'),pair=add(left,'sheet-pair');
 for(const [label,c] of [['Legend',d.legend],['Champion',chosen]]){const slot=add(pair,'');add(slot,'sheet-label',label);face(slot,c,150)}
 add(left,'sheet-label','Battlefields  /  3');
 for(const c of d.battlefields)face(left,c,218);
 const main=add(root,'sheet-main'),groups=photoGroups(d.deck,d.chosen),{width,cols}=photoRows(groups);
 add(main,'sheet-label','Main deck  /  '+(d.deck.length-1)+' cards');
 const flow=add(main,'sheet-flow');
 for(const g of groups){
  const section=add(flow,'sheet-group');add(section,'sheet-label',g.label+'  /  '+g.count);
  const row=add(section,'sheet-row');row.style.width=(Math.min(cols,g.items.length)*(width+8)-8)+'px';
  for(const {c,n} of g.items)face(row,c,width,n);
 }
 const foot=add(root,'sheet-bottom'),runes=add(foot,'');
 add(runes,'sheet-label','Runes  /  12');const rr=add(runes,'sheet-row');
 d.legend.domains.forEach((domain,i)=>{if(d.runes[i])face(rr,catalog.find(c=>c.type==='Rune'&&c.name===domain+' Rune'&&c.cardTypeLabels.includes('Basic')),98,d.runes[i])});
 if(d.sideboard.length){const side=add(foot,'');add(side,'sheet-label','Sideboard  /  '+d.sideboard.length);const row=add(side,'sheet-row');for(const {c,n} of photoCounts(d.sideboard))face(row,c,84,n)}
 function fit(){root.style.transform='translate(-50%,-50%) scale('+Math.min(modal.clientWidth/1600,modal.clientHeight/900)+')'}
 modal.showModal();root.tabIndex=-1;root.focus({preventScroll:true});fit();window.addEventListener('resize',fit);
 modal.onclose=()=>{window.removeEventListener('resize',fit);root.replaceChildren()};
 document.getElementById('photo-close').onclick=()=>modal.close();
 modal.onclick=e=>{modal.close()};
}
