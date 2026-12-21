(()=>{
 const check=$('two-taps'),key='arena-two-taps';
 try{check.checked=localStorage.getItem(key)==='true'}catch{}
 check.onchange=()=>{try{localStorage.setItem(key,String(check.checked))}catch{}};
 const toggle=$('fullscreen-toggle'),root=document.documentElement;
 const active=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
 function sync(){
  toggle.title=active()?'Exit fullscreen':'Enter fullscreen';
  toggle.setAttribute('aria-label',toggle.title);
  toggle.setAttribute('aria-pressed',String(active()));
  toggle.textContent=active()?'↙':'⛶';
 }
  
 toggle.onclick=async()=>{const request=root.requestFullscreen||root.webkitRequestFullscreen;
  try{
   if(active())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
   else if(request)await request.call(root);
   else throw Error();
   sync();
  }catch{
   const note=$('fullscreen-note');note.hidden=false;
   setTimeout(()=>note.hidden=true,3500)
  }
 };
 for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,sync);
 sync();
})();
let pendingChoice=null;
function cancelChoice(){
 if(!pendingChoice)return;
 const {button}=pendingChoice;
 button.classList.remove('confirm-pick');button.removeAttribute('aria-pressed');
 pendingChoice=null;
}
function chooseCard(c,el,side=false,button=el){
 if(picking||!run?.canPick(c,side))return;
 if($('two-taps').checked&&pendingChoice?.button!==button){
  cancelChoice();pendingChoice={button};button.classList.add('confirm-pick');button.setAttribute('aria-pressed','true');return;
 }
 cancelChoice();selectDraftCard(c,el,side);
}
document.addEventListener('click',e=>{if(pendingChoice&&!pendingChoice.button.contains(e.target))cancelChoice()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')cancelChoice()});
