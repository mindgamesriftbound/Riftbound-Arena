// Keep mouse drafting immediate. A touch or a narrow screen opens a review first.
const compactView=matchMedia('(max-width: 960px), (max-height: 540px)');
let lastTouch=false;
document.addEventListener('pointerdown',e=>{lastTouch=e.pointerType==='touch'||e.pointerType==='pen'},true);
function usePreview(e){
 return compactView.matches||e?.pointerType==='touch'||e?.pointerType==='pen'||lastTouch||matchMedia('(hover:none)').matches;
}
function tapPreview(node,c){
 node.onclick=e=>{if(usePreview(e))inspectCard(c)};
}
function inspectCard(c,offer,sideFirst=false){
 if(offer&&picking)return;
 hidePreview();
 const dialog=$('inspect'),art=$('inspect-art'),actions=$('inspect-actions');
 art.replaceChildren();actions.replaceChildren();
 dialog.classList.toggle('wide-card',c.type==='Battlefield');
 const img=new Image();img.alt=c.name;
 img.onerror=()=>{art.textContent=c.name};
 art.append(c.type==='Battlefield'?battlefieldArt(img):img);ArenaArt.assign(img,c.image);
 function add(label,cb){
  const b=document.createElement('button');b.textContent=label;b.onclick=()=>{dialog.close();cb?.()};actions.append(b);
 }
 if(offer){
  for(const side of sideFirst?[true,false]:[false,true]){
   if(!run.canPick(c,side))continue;
   const label=side?'Add to Sideboard':!run.legend?'Choose Legend':run.battlefieldDue?'Choose Battlefield':'Add to Deck';
   add(label,()=>selectDraftCard(c,offer,side));
  }
 }
 add('Close');dialog.onclick=e=>{if(e.target===dialog)dialog.close()};dialog.showModal();
}
document.addEventListener('DOMContentLoaded',()=>{
 $('jump-deck').onclick=()=>document.querySelector('#draft aside').scrollIntoView({block:'start'});
 $('jump-picks').onclick=()=>window.scrollTo(0,0);
 $('legend-header-art').onclick=()=>{if(run?.legend)inspectCard(run.legend)};
 document.addEventListener('pointerdown',e=>{
  if(e.target.closest('#champion-slot'))return;
  const m=document.querySelector('.champion-menu');if(m){m.hidden=true;document.querySelector('.champion-change')?.setAttribute('aria-expanded','false')}
 });
});
