// Practice draft uses the existing engine with an independent all-domain pool.
(function(root){
function createPractice(cards,engine,rng=Math.random){
 const pool=cards.filter(c=>['Unit','Spell','Gear'].includes(c.type)&&!c.signature&&c.domains.some(d=>d!=='Colorless')&&c.image&&engine.rating(c,null,'wild'));
 const profile=engine.legendProfile(cards,null,pool,'wild');
 let previous='';
 function next(){
  const cards=engine.sampleTarget(profile,false,rng,undefined,{seenTriples:previous?[previous]:[]});
  previous=cards.map(c=>c.id).sort().join('|');
  return cards;
 }
 return {next};
}
if(typeof module!=='undefined'&&module.exports)module.exports={createPractice};
if(typeof window==='undefined')return;
const make=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt)el.textContent=txt;return el};
function paragraph(title,text){
 const p=make('p');p.append(make('strong','',title+' '),document.createTextNode(text));return p;
}
root.renderPracticeGuide=function(panel){
 panel.replaceChildren();
 const layout=make('div','practice-layout'),left=make('section','practice-draft'),right=make('section','practice-explanation'),choices=make('div','practice-choices'),prompt=make('h2','','Choose a Card'),counter=make('p','practice-counter','Practice Draft · Pick 1'),status=make('p','practice-status','Choose any card to see your next three choices.');
 status.setAttribute('aria-live','polite');
 left.append(prompt,counter,choices,status);
 right.append(make('h3','','How does drafting work?'),
  paragraph('Choose your Legend.','Your Legend determines the two domains you can draft from in a real run.'),
  paragraph('Choose one of three cards.','Each offer groups cards of similar strength. Pick the card that best suits your current deck.'),
  paragraph('Build your deck.','Your picks build a 40-card main deck. Each locked-in choice is permanent.'),
  paragraph('Play with friends.','When your draft is finished, export your deck list to build it in person or play with friends on simulators such as Rift Atlas or TCG Arena.'),
  paragraph('Not in your collection?','In Settings → Draft, enable “Not in my collection mode.” Use the × on an offered card that you do not own to replace it with another card of the same type, so you can play a simulated draft with your own collection.'));
 layout.append(left,right);panel.append(layout);
 const practice=createPractice(root.CATALOG,ArenaEngine);let pick=1;
 function render(choose=null){
  hidePreview();choices.replaceChildren();counter.textContent='Practice Draft · Pick '+pick;
  const offer=practice.next();
  offer.forEach(c=>{
   // Same visual card component used in the real draft. Replace its pick handler
   // so that it can never access, mutate or save a live draft.
   const b=card(c,true);b.dataset.cardId=c.id;b.type='button';b.onclick=()=>{pick++;render(c.name)};
   choices.append(b);
  });
  status.textContent=choose?'You chose '+choose+'. Here are your next three cards.':'Choose any card to see your next three choices.';
 }
 render();
};
root.renderModesGuide=function(panel){
 panel.replaceChildren();
 panel.append(make('h2','','Game Modes'),make('p','strength-intro','Choose the Arena Draft experience that suits you and your friends.'));
 const grid=make('div','game-mode-guide');
 const modes=[
 ['Standard','Designed for online play against constructed decks, following standard deckbuilding restrictions.',['Only legal cards are allowed.','Maximum three copies of each card.','10 sideboard cards.'],'standard'],
 ['Wild','The recommended way to play Arena Draft. Enjoy more freedom while keeping some control over the chaos.',['Banned cards appear 50% less often.','Unlimited copies by default; enable the three-copy limit in Settings if desired.','5 sideboard cards.'],'wild'],
 ['Frenzy','A scary way to draft a deck. There is no sideboard, so every choice matters. Get ready for some really unbalanced decks.',['Banned cards have no additional appearance penalty. Normal card weights and strength grouping still apply.','Unlimited copies by default; enable the three-copy limit in Settings if desired.','No sideboard cards.'],'frenzy']
 ];
 for(const [title,description,rules,id] of modes){
  const panel=make('section','game-mode-panel');panel.dataset.mode=id;
  panel.append(make('h3','',title));if(id==='wild')panel.append(make('p','mode-recommended','Recommended'));
  panel.append(make('p','',description));const ul=make('ul');rules.forEach(rule=>ul.append(make('li','',rule)));panel.append(ul);grid.append(panel);
 }
 const luck=make('section','game-mode-luck');luck.append(make('h3','','Customize your luck'),make('p','','In Settings → Draft, adjust the Luck slider if you want luckier or unluckier decks. Lower luck offers a greater drafting challenge, while higher luck increases the chances of seeing stronger cards. The setting applies to new runs.'));
 const go=make('button','','Open Settings');go.type='button';go.onclick=()=>screen('settings');luck.append(go);panel.append(grid,luck);
};
})(typeof window!=='undefined'?window:globalThis);
