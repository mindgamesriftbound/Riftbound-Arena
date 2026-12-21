const mixer={fx:{level:100,muted:false},voice:{level:85,muted:false}};
function soundLevel(id){return mixer[id].muted?0:mixer[id].level/100}
function paintSound(id){
 const m=mixer[id],button=$(id+'-mute');
 $(id+'-level').value=m.level;$(id+'-value').textContent=m.level+'%';
 button.textContent=m.muted?'Unmute':'Mute';
 button.setAttribute('aria-pressed',String(m.muted));
 button.setAttribute('aria-label',button.textContent+(id==='voice'?' legend voices':' button and card sounds'));
 if(id==='voice')window.syncVoice?.();
 try{localStorage.setItem('arena-mix-'+id,JSON.stringify(m))}catch{}
}
for(const id of ['fx','voice']){
 const m=mixer[id];
 try{const old=JSON.parse(localStorage.getItem('arena-mix-'+id));if(old&&Number.isFinite(old.level)&&old.level>=0&&old.level<=100){m.level=old.level;m.muted=!!old.muted}}catch{}
 $(id+'-level').oninput=e=>{m.level=Number(e.target.value);m.muted=false;paintSound(id)};
 $(id+'-mute').onclick=()=>{m.muted=!m.muted;paintSound(id)};
 paintSound(id)
}
function resetSounds(){for(const id of ['fx','voice']){mixer[id]={level:id==='fx'?100:85,muted:false};paintSound(id)}}
