// Tutorial-only deck examples; never modify the active run.
(()=>{
const groups=[
 [1,'Chosen Champion','♛','champion'],[3,'Two-drop A','2','early'],[3,'Two-drop B','2','early2'],[3,'2–3 drops','2–3','mid'],
 [3,'3–4 drops','3–4','mid'],[3,'4–5 drops','4–5','late'],[2,'5+ drops A','5+','heavy'],[2,'5+ drops B','5+','heavy2'],
 [3,'Small core spell A','Small','spell'],[3,'Small core spell B','Small','spell2'],[2,'Big core spell A','Big','bigspell'],[2,'Big core spell B','Big','bigspell2'],
 [3,'Flex','Flex','flex'],[3,'Flex','Flex','flex'],[4,'Flex','Flex','flex']
];
const decks=[
 {name:'Master Yi',legend:'ogs-019-024',domains:'Calm & Body',ids:['unl-113-219','sfd-036-221','unl-053-219','ogn-136-298','ogn-132-298','unl-120-219','rad-081-167','sfd-105-221','ogn-045-298','ogn-058-298','unl-042-219','ven-083-166','sfd-097-221','ogn-043-298',['ven-081-166','ogn-156-298','unl-192-219','ogn-046-298']]},
 {name:'Draven',legend:'sfd-185-221',domains:'Fury & Chaos',ids:['ogn-028-298','rad-107-167','ogn-199-298','rad-105-167','ogn-012-298','ogn-039-298','unl-150-219','sfd-021-221','ogn-029-298','sfd-145-221','ogn-169-298','unl-128-219','sfd-186-221','unl-141-219',['sfd-136-221','ven-012-166','ogn-027-298','ogn-172-298']]},
 {name:'Viktor',legend:'ogn-265-298',domains:'Mind & Order',ids:['ogn-117-298','unl-153-219','sfd-155-221','sfd-176-221','rad-119-167','ven-124-166','unl-176-219','ogn-116-298','ogn-095-298','ogn-209-298','ogn-213-298','ogn-221-298','sfd-070-221','unl-078-219',['sfd-080-221','ven-135-166','ogn-105-298','unl-063-219']]}
];
const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
const lookup=id=>window.CATALOG.find(c=>c.id===id);
function picture(button,c){
 const img=make('img');img.alt=c.name;img.loading='lazy';
 img.onerror=()=>{img.hidden=true;button.classList.add('tutorial-art-missing')};
 button.append(img,make('span','tutorial-art-name',c.name));ArenaArt.assign(img,c.image);
}
function wirePreview(button,c){button.onpointerenter=e=>showPreview(c,e);button.onpointermove=positionPreview;button.onpointerleave=hidePreview;button.onblur=hidePreview;button.onclick=()=>inspectCard(c)}
window.renderBalancedGuide=function(panel){
 panel.replaceChildren();
 panel.append(make('h2','','Balanced Deck'),make('p','strength-intro','These examples show what a balanced constructed deck can look like. Your Arena deck will not look exactly like these decks because your choices are limited by the draft. Use this structure as a goal: aim for a reliable energy curve, core spells and flexible cards that complement your deck. Select a Legend to see an example.'));
 const layout=make('div','balanced-layout'),main=make('div','balanced-main'),side=make('div','balanced-side'),board=make('div','balanced-board'),status=make('p','balanced-status','Recommended deck structure · 40 cards'),selectors=[];
 status.setAttribute('aria-live','polite');
 main.append(status,board);side.append(make('h3','','Example decks'));layout.append(main,side);panel.append(layout);
 function render(deck){
  hidePreview();board.replaceChildren();status.textContent=deck?deck.name+' example · 40 cards':'Recommended deck structure · 40 cards';
  selectors.forEach(({button,d})=>button.setAttribute('aria-pressed',String(d===deck)));
  const rows=[[0,4,'Early-game units'],[4,8,'Mid- and late-game units'],[8,12,'Core spells'],[12,15,'Flexible cards']];
  for(const [start,end,title] of rows){
   const heading=make('h3','balanced-row-heading',title),row=make('div','balanced-row');board.append(heading,row);
   for(let i=start;i<end;i++){
    const [count,name,short,style]=groups[i],g=make('div','balanced-group');
    g.style.setProperty('--count',count);g.dataset.group=style;
    for(let j=0;j<count;j++){
     const id=deck&&(Array.isArray(deck.ids[i])?deck.ids[i][j]:deck.ids[i]),c=id&&lookup(id);
     if(c){const b=make('button','balanced-card balanced-filled');b.type='button';b.setAttribute('aria-label',c.name+' — view full card');picture(b,c);wirePreview(b,c);g.append(b)}
     else{const b=make('div','balanced-card balanced-empty');b.append(make('strong','',id||short),make('span','',id?'Artwork unavailable':i===0?'Champion':i<8?'Unit':i<12?'Spell':'Flex'));g.append(b)}
    }
    g.append(make('span','balanced-group-name',name));row.append(g);
   }
  }
 }
 for(const d of decks){
  const b=make('button','balanced-legend');b.type='button';b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','Show '+d.name+' example deck');const c=lookup(d.legend);
  if(c){const art=make('div','balanced-legend-art');picture(art,c);b.append(art)}
  b.onclick=()=>render(d);side.append(b);selectors.push({button:b,d});
 }
 const reset=make('button','balanced-reset','Show deck structure');reset.onclick=()=>render(null);side.append(reset);
 render(null);
 const explanation=make('section','balanced-explanation');explanation.append(make('h3','','What makes a balanced deck?'));
 const paragraphs=[
 ['Start scoring early','Aim for around seven two-drops. A cheap unit backed by a combat trick can start scoring points immediately. Look for enough 2–3 energy units to consistently have something to play.'],
 ['Build an energy curve','A strong deck needs units at different costs. Around 20 slots, including your chosen champion, form a good starting point for your unit curve. Avoid filling your deck with expensive units that you cannot play early.'],
 ['Draft core spells','A mix of cheap combat tricks and larger spells helps your units win fights and lets you respond to your opponent. Multiple copies of reliable cards improve consistency.'],
 ['Use flexible slots wisely','The remaining ten slots can be Hidden cards, equipment or other gear, extra units, spells or cards that support your Legend. Gear and Hidden cards are optional; do not force them if your deck does not need them.'],
 ['Adapt as you go','These decks are examples, not strict requirements. The card groups show a suggested structure, not an exact energy or type requirement for every example. Early picks should be reliable by themselves; later picks can fill missing roles or support synergies already in your deck.']
 ];
 for(const [title,body] of paragraphs){const p=make('p');p.append(make('strong','',title+' — '),document.createTextNode(body));explanation.append(p)}
 panel.append(explanation);
};
if(typeof module!=='undefined'&&module.exports)module.exports={groups,decks};
})();
