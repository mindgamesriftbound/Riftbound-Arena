(()=>{const audio=document.getElementById('menu-music'),toggle=document.getElementById('music-toggle'),slider=document.getElementById('music-volume'),status=document.getElementById('music-status');let muted=false,started=false,frame=0,failed=false,menu=.5,draft=.2,revision=0,ducked=false;try{const p=JSON.parse(localStorage.getItem('riftbound-music-v27')||'{}');if(Number.isFinite(p.menu))menu=Math.max(0,Math.min(1,p.menu));if(Number.isFinite(p.draft))draft=Math.max(0,Math.min(1,p.draft));muted=!!p.muted}catch{}audio.volume=0;function inDraft(){return document.getElementById('home').hidden}let previewVolume='draft';
function target(){return !document.getElementById('settings').hidden?(previewVolume==='menu'?menu:draft):inDraft()?draft:menu}function save(){try{localStorage.setItem('riftbound-music-v27',JSON.stringify({menu,draft,muted}))}catch{}}function fade(value){cancelAnimationFrame(frame);const start=performance.now(),from=audio.volume;function step(t){const f=Math.min(1,(t-start)/650);audio.volume=Math.max(0,Math.min(1,from+(value-from)*f));if(f<1)frame=requestAnimationFrame(step)}frame=requestAnimationFrame(step)}for(const id of ['menu','draft']){
 document.getElementById(id+'-level').oninput=e=>{
   previewVolume=id;if(id==='menu')menu=+e.target.value/100;else draft=+e.target.value/100;
   muted=false;save();refresh();
 };
}
window.resetMusic=()=>{menu=.5;draft=.2;muted=false;save();refresh()};
const settingsMute=document.getElementById('setting-music');
settingsMute.onclick=()=>{muted=!muted;save();refresh()};
function refresh(){
 settingsMute.textContent=muted?'Unmute music':'Mute music';
 settingsMute.setAttribute('aria-pressed',String(muted));
 for(const [id,value] of [['menu',menu],['draft',draft]]){
  document.getElementById(id+'-level').value=Math.round(value*100);
  document.getElementById(id+'-out').textContent=Math.round(value*100)+'%';
 }
const token=++revision;slider.value=Math.round(target()*100);document.getElementById('music-percent').textContent=slider.value+'%';toggle.setAttribute('aria-pressed',String(muted));toggle.textContent=muted?'🔇':'♫';toggle.setAttribute('aria-label',muted?'Unmute music':'Mute music');if(!started||failed)return;fade(muted?0:target()*(ducked?.35:1));if(audio.paused)audio.play().then(()=>{if(token===revision)status.textContent=''}).catch(()=>{if(token===revision)status.textContent='Click to enable music'})}window.duckMusic=value=>{ducked=value;refresh()};function unlock(){if(!started||audio.paused){started=true;refresh()}}document.addEventListener('pointerdown',unlock);document.addEventListener('keydown',unlock);toggle.onclick=()=>{muted=!muted;save();refresh()};slider.oninput=()=>{if(inDraft()&&(document.getElementById("settings").hidden||previewVolume==="draft"))draft=Number(slider.value)/100;else menu=Number(slider.value)/100;save();refresh()};audio.addEventListener('error',()=>{failed=true;status.textContent='Soundtrack file missing'});const observer=new MutationObserver(refresh);for(const id of ['home','draft','library','showcase'])observer.observe(document.getElementById(id),{attributes:true,attributeFilter:['hidden']});refresh()})();
