// Save compressed image files by their full, versioned gallery URL.
function createArtwork(env, catalog, report){
 const urls=new Set(catalog.map(c=>c.image).filter(Boolean)), saved=new Map(),jobs=new Map(),seen=new Set();
 const bindings=new WeakMap(),failed=new Set();
 let consecutiveErrors=0,db,bytes=0,active=0,paused=false,epoch=0,status='',started=false,order=[],clearing=false;
 try{paused=env.localStorage.getItem('arena-art-paused')==='yes'}catch{}
 function update(){report({count:saved.size,total:urls.size,bytes,paused,status,failures:failed.size,clearing,done:seen.size>=urls.size})}
 function store(name,mode='readonly'){return db.transaction(name,mode).objectStore(name)}
 function request(req){return new Promise((ok,no)=>{req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)})}
 function transact(fn){
  return new Promise((ok,no)=>{
   const tx=db.transaction(['files','sizes'],'readwrite');
   tx.oncomplete=()=>ok();tx.onabort=()=>no(tx.error);fn(tx.objectStore('files'),tx.objectStore('sizes'));
  })
 }
 async function init(){
  try{
   const req=env.indexedDB.open('riftbound-arena-artwork',1);
   req.onupgradeneeded=()=>{req.result.createObjectStore('files');req.result.createObjectStore('sizes')};
   db=await request(req);
   const sizes=store('sizes'),[ids,values]=await Promise.all([request(sizes.getAllKeys()),request(sizes.getAll())]);
   const stale=[];
   ids.forEach((id,i)=>{if(urls.has(id)){saved.set(id,values[i]);seen.add(id);bytes+=values[i]}else stale.push(id)});
   if(stale.length)await transact((files,sizes)=>stale.forEach(k=>{files.delete(k);sizes.delete(k)}));
  }catch{db=null;status='Browser cache only. Local artwork storage unavailable.'}
  update();
 }
 const ready=init();
 function prioritize(run){
  const first=run?.legend?[...run.choices,...run.pool,...run.battlefieldPlan.flat().map(id=>catalog.find(c=>c.id===id))]:[...(run?.choices||[]),...catalog.filter(c=>c.type==='Legend')];
  order=[...new Set([...first,...catalog].map(c=>c?.image).filter(Boolean))].filter(url=>!seen.has(url));
  pump();
 }
 function pump(){
  if(!started||paused||clearing||env.document?.hidden)return;
  if(status){
   if(!env.Image||status.startsWith('Storage full')||consecutiveErrors>=12)return;
   while(active<2&&order.length){
    const u=order.shift();if(saved.has(u)||seen.has(u)||jobs.has(u))continue;
    const image=new env.Image(),version=epoch;active++;image.fetchPriority='low';
    image.onload=image.onerror=e=>{
     active--;if(version===epoch){seen.add(u);if(e.type==='error')consecutiveErrors++;else consecutiveErrors=0}
     pump();
    };image.src=u;
   }
   return;
  }
  while(active<3&&order.length){
   const url=order.shift();
   if(!jobs.has(url)&&!seen.has(url))load(url,2);
  }
 }
 async function retrieve(url,priority,version){
  await ready;
  if(saved.has(url)){
   try{
    const blob=await request(store('files').get(url));
    if(blob?.size)return blob;
   }catch{}
   bytes-=saved.get(url);saved.delete(url);
  }
  if(!db||status||clearing||version!==epoch||!urls.has(url))return null;
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),priority===2?16000:5500);
  try{
   const res=await env.fetch(url,{mode:'cors',credentials:'omit',signal:controller.signal,priority:['high','auto','low'][priority]});
   if(!res.ok)throw Error('HTTP '+res.status);
   const blob=await res.blob();
   if(!blob.size||!blob.type.startsWith('image/'))throw Error('Invalid artwork');
   consecutiveErrors=0;failed.delete(url);
   if(version===epoch&&!clearing&&!status){
    try{
     await transact((files,sizes)=>{files.put(blob,url);sizes.put(blob.size,url)});
     if(version===epoch){saved.set(url,blob.size);bytes+=blob.size}
    }catch(e){status=e?.name==='QuotaExceededError'?'Storage full. Saved images remain available.':'Storage write failed. Using browser cache.'}
   }
   return blob;
  }catch{
   if(version===epoch){failed.add(url);if(++consecutiveErrors>=6)status='Image downloads unavailable. Using browser cache.'}
   return null;
  }finally{clearTimeout(timer)}
 }
 function load(url,priority=0){
  if(jobs.has(url))return jobs.get(url);
  const version=epoch;active++;
  const p=retrieve(url,priority,version).finally(()=>{
   if(version===epoch)seen.add(url);
   if(jobs.get(url)===p)jobs.delete(url);
   active--;update();pump();
  });
  jobs.set(url,p);return p;
 }
 function assign(img,url,priority=1){
  if(!url)return;
  const previous=bindings.get(img);
  if(previous?.url===url)return;
  previous?.release?.();if(previous)img.removeAttribute("src");
  const state={url};bindings.set(img,state);
  const valid=()=>bindings.get(img)===state;
  async function display(){
   const blob=await load(url,priority);
   if(!valid())return;
   if(!blob){img.src=url;return}
   const local=env.URL.createObjectURL(blob);
   const release=()=>{env.URL.revokeObjectURL(local);img.removeEventListener('load',release);img.removeEventListener('error',bad,true)};
   function bad(e){
    release();if(!valid())return;
    e.stopImmediatePropagation();img.src=url;
    if(saved.has(url)){bytes-=saved.get(url);saved.delete(url);transact((f,s)=>{f.delete(url);s.delete(url)}).catch(()=>{});update()}
   }
   state.release=release;img.addEventListener('load',release,{once:true});img.addEventListener('error',bad,true);img.src=local;
  }
  if(img.loading==='lazy'&&env.IntersectionObserver){
   const io=new env.IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){io.disconnect();if(valid())display()}},{rootMargin:'450px'});
   state.release=()=>io.disconnect();io.observe(img);
  }else display();
 }
 async function start(run){await ready;started=true;prioritize(run);env.document?.addEventListener('visibilitychange',pump)}
 function pause(value){
  paused=value;try{env.localStorage.setItem('arena-art-paused',value?'yes':'no')}catch{}
  if(!value){consecutiveErrors=0;if(db)status='';for(const u of failed)seen.delete(u);order=[...new Set([...order,...failed])];failed.clear()}
  update();pump()
 }
 async function clear(){
  await ready;if(!db||clearing)return;
  clearing=true;epoch++;pause(true);jobs.clear();
  try{
   await transact((f,s)=>{f.clear();s.clear()});
   saved.clear();seen.clear();failed.clear();bytes=0;status='';order=[...urls];
  }catch{status='Could not clear artwork storage.'}
  clearing=false;update();
 }
 return {assign,load,prioritize,start,pause,clear,ready};
}
if(typeof module!=='undefined')module.exports=createArtwork;
else{
 const meter=document.getElementById('art-meter'),message=document.getElementById('art-message'),toggle=document.getElementById('art-toggle'),erase=document.getElementById('art-clear');
 const art=window.ArenaArt=createArtwork(window,window.CATALOG,s=>{
  meter.max=s.total;meter.value=s.count;
  message.textContent=s.count+' / '+s.total+' saved · '+(s.bytes/1048576).toFixed(1)+' MB · '+(s.status||(s.paused?'Background downloads paused':s.count===s.total?'Complete':s.done?'Some images unavailable':'Downloading in background'));
  toggle.textContent=s.status||s.done&&s.failures?'Retry':s.paused?'Resume downloads':'Pause downloads';
  toggle.disabled=s.clearing||s.count===s.total;erase.disabled=s.clearing||!s.count;
  toggle.onclick=()=>art.pause(!s.paused&&!s.status&&!(s.done&&s.failures));
 });
 erase.onclick=()=>{if(confirm('Clear saved artwork and pause background downloads? Your draft and settings will stay intact.'))art.clear()};
 window.addEventListener('DOMContentLoaded',()=>setTimeout(()=>art.start(run),100),{once:true});
}
