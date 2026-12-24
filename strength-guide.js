// Educational examples only; this guide does not modify card ratings or draft odds.
window.renderStrengthGuide=function(panel){
 const strong=[
  ['Value for Cost','Cards that provide reliable value for their energy and power cost. Lonely Poro, Discipline and Kai\'Sa, Survivor draw a card without costing power, replacing themselves without deramping you. They give plenty of value and can be played in many situations.'],
  ['Combat Tricks','Combat tricks let your units survive while removing opposing units. Even inexpensive tricks can swing a fight. They are not always spells: Vi, Peacekeeper can create an advantage while attacking.'],
  ['Snowballing Threats','Threats like Kai\'Sa, Survivor and Kayle, Justified need to be removed very quickly or they generate too much value to recover from. Equipment such as B.F. Sword can be attached to already large units, making them especially difficult to stop when they have strong effects. Gear offers ongoing value and is hard to remove in limited formats.'],
  ['Accelerants','These cards help turn a losing position into a winning one. Accelerate units such as Kai\'Sa, Survivor can immediately affect a battlefield, while Thousand-Tailed Watcher can dramatically turn a game around.'],
  ['Removal','Spells like Charm and Falling Star can remove units in base. Timely removal can set your opponent back several turns while they find more units to play.'],
  ['Two-Drops','A good two-drop lets you start scoring points early. Protecting it with a combat trick can win a game almost single-handedly. Aim for around seven two-drops in an Arena or sealed deck.'],
  ['Big Units','Big units are often very strong in sealed and Arena because removal for large threats is harder to find. Once a big unit sticks on the board, it can win a game by itself. Equipment such as B.F. Sword can also turn an ordinary unit into a large threat.']
 ];
 const strongRows=[
  [['ogn-039-298',[1,3,4]],['ven-012-166',[4]],['ogn-029-298',[5]]],
  [['ogn-058-298',[1,2]],['sfd-036-221',[1,6]],['ogn-043-298',[1,5]]],
  [['ogn-116-298',[1,4,7]],['ogn-095-298',[1,2]],['rad-060-167',[1,7]]],
  [['unl-120-219',[1,2,4,7]],['sfd-097-221',[1,2]],['ven-083-166',[1,5]]],
  [['rad-107-167',[1,2,5,6]],['unl-150-219',[1]],['ogn-172-298',[2,5]]],
  [['ven-134-166',[1,3,7]],['unl-176-219',[1,2]],['sfd-161-221',[3,7]]]
 ];
 const weak=[
  ['Decrees','Decrees can offer excellent value for their cost, but only work against certain colors. You may rarely have a reason to play them. Keep them in your sideboard when the format allows it.'],
  ['Gear Removal','These cards are highly situational because they need enemy gear to have their intended impact. Some opponents have few or no gears, so it is often better to keep specialized gear removal in the sideboard when available.'],
  ['Less Consistent in Draft','These cards often depend on specific synergies or two-card combos instead of providing strong standalone value. In competitive or sealed play, you can construct a deck from a known card pool. In Arena, picks are permanent: prioritize standalone value early and draft combo-dependent cards later, once you know you have the support.'],
  ['Seals','Seals can be useful in constructed decks because they help you play expensive cards earlier than usual. But in a highly inconsistent format, they are often detrimental topdecks. When you are losing and desperately need a card that can save you, drawing a Seal instead of an impactful unit or spell can cost you the game. Their lack of standalone value makes them poor Arena picks.'],
  ['Power-Crept Cards','These cards are not necessarily bad. Some, like Skyward Strike, can still be quite strong. However, better alternatives in the same color, such as Charm, lower their relative strength.']
 ];
 const weakRows=[
  ['ven-015-166','ven-003-166','unl-022-219','ogn-040-298','unl-007-219'],
  ['ven-040-166','sfd-032-221','sfd-057-221','ogn-081-298','unl-038-219'],
  ['ven-061-166','unl-070-219','sfd-080-221','ogn-120-298','rad-048-167'],
  ['ven-085-166','ven-080-166','ogn-138-298','ogn-163-298','sfd-093-221'],
  ['ven-107-166','rad-101-167','ven-099-166','ogn-204-298','ogn-175-298'],
  ['ven-131-166','ogn-224-298','sfd-168-221','ogn-245-298','ogn-219-298']
 ];
 const domains=['Fury','Calm','Mind','Body','Chaos','Order'];
 const make=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt)el.textContent=txt;return el};
 function addCategory(parent,data,key){
  const el=make('button','strength-category');el.type='button';el.dataset.category=key;el.setAttribute('aria-pressed','false');
  el.append(make('strong','',data[0]),make('span','',data[1]));parent.append(el);
 }
 function example(id,groups,domain){
  const c=window.CATALOG.find(x=>x.id===id),el=make('button','strength-example');el.type='button';el.dataset.groups=groups.join(' ');el.dataset.domain=domain;
  el.setAttribute('aria-label',c.name+' — view full card');
  const img=make('img');img.alt=c.name;img.loading='lazy';img.onerror=()=>{img.hidden=true;el.classList.add('art-unavailable')};
  ArenaArt.assign(img,c.image);el.append(img,make('span','strength-card-name',c.name));
  el.onpointerenter=e=>showPreview(c,e);el.onpointermove=positionPreview;el.onpointerleave=hidePreview;el.onblur=hidePreview;el.onclick=()=>inspectCard(c);
  return el;
 }
 function wire(section){
  let pinned='',hovered='',focused='';
  const buttons=[...section.querySelectorAll('[data-category]')],examples=[...section.querySelectorAll('[data-groups]')];
  const update=()=>{const active=hovered||focused||pinned;section.classList.toggle('filtering',!!active);
   for(const b of buttons){b.classList.toggle('highlighted',b.dataset.category===active);b.setAttribute('aria-pressed',String(b.dataset.category===pinned))}
   for(const c of examples)c.classList.toggle('highlighted',!!active&&c.dataset.groups.split(' ').includes(active));
  };
  for(const b of buttons){const key=b.dataset.category;
   b.onpointerenter=e=>{if(e.pointerType==='mouse'){hovered=key;update()}};
   b.onpointerleave=()=>{hovered='';update()};
   b.onfocus=()=>{if(b.matches(':focus-visible')){focused=key;update()}};
   b.onblur=()=>{focused='';update()};
   b.onclick=()=>{pinned=pinned===key?'':key;update()};
  }
  section.addEventListener('keydown',e=>{if(e.key==='Escape'){pinned=hovered=focused='';update()}});
 }
 panel.replaceChildren();
 panel.append(make('h2','','Card Strength'),make('p','strength-intro','Strength ratings consider competitive play, sealed play and the factors that make a card reliable in an Arena draft. Your three choices are generally close in strength, so think about the role each card plays in your deck.'));
 const high=make('section','strength-section'),layout=make('div','strength-layout'),categories=make('div','strength-categories'),gallery=make('div','strength-gallery');
 high.append(make('h3','','What makes a card strong?'),make('p','strength-instruction','Hover over or select a category to highlight its example cards. Select a card to see it in full.'),layout);
 strong.forEach((d,i)=>addCategory(categories,d,i+1));layout.append(categories,gallery);
 strongRows.forEach((row,i)=>{const line=make('div','strength-domain-row');line.setAttribute('aria-label',domains[i]);row.forEach(([id,groups])=>line.append(example(id,groups,domains[i])));gallery.append(line)});
 wire(high);panel.append(high);
 const low=make('section','strength-section strength-low'),weakLayout=make('div','strength-layout strength-layout-expanded'),weakCategories=make('div','strength-categories'),weakGallery=make('div','strength-gallery');
 low.append(make('h3','','What makes a card weaker?'),make('p','strength-intro','A lower rating does not mean a card is useless. Some cards are situational, less consistent in draft or simply have stronger alternatives.'),make('p','strength-instruction','Hover over or select a category to highlight its column.'),weakLayout);
 weak.forEach((d,j)=>addCategory(weakCategories,d,j+1));weakRows.forEach((row,i)=>{const line=make('div','strength-domain-row');line.setAttribute('aria-label',domains[i]);row.forEach((id,j)=>line.append(example(id,[j+1],domains[i])));weakGallery.append(line)});weakLayout.append(weakCategories,weakGallery);
 wire(low);panel.append(low);
};
