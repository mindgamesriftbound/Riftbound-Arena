const assert=require('node:assert/strict'),create=require('../artwork');
global.window=global;require('../cards');require('../catalog');
let calls=[],state,quota=false,offline=false;
const tables={files:new Map(),sizes:new Map()};
function req(result){const r={result};queueMicrotask(()=>r.onsuccess());return r}
const db={transaction(){const tx={objectStore(name){const m=tables[name];return {get:k=>req(m.get(k)),getAll:()=>req([...m.values()]),getAllKeys:()=>req([...m.keys()]),clear:()=>m.clear(),delete:k=>m.delete(k),put:(v,k)=>{if(!quota)m.set(k,v)}}}};queueMicrotask(()=>{if(quota){tx.error={name:'QuotaExceededError'};tx.onabort?.()}else tx.oncomplete?.()});return tx}};
const env={indexedDB:{open:()=>req(db)},fetch:async u=>{calls.push(u);if(offline)throw Error();return {ok:true,blob:async()=>new Blob([u],{type:'image/png'})}}};
const make=()=>create(env,CATALOG,s=>state=s);
(async()=>{
 let a=make();await a.start(null);
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(state.count,CATALOG.length);assert.equal(calls.length,CATALOG.length);assert.equal(calls[0],CATALOG.find(c=>c.type==='Legend').image);
 calls=[];offline=true;a=make();await a.start(null);
 for(const c of CATALOG)assert(await a.load(c.image));
 assert.equal(calls.length,0);assert.equal(state.count,CATALOG.length);
 await a.clear();assert.equal(state.count,0);assert.equal(tables.files.size,0);
 assert.equal(await a.load(CATALOG[0].image),null);
 offline=false;quota=true;assert(await a.load(CATALOG[1].image));assert(state.status.includes('full'));
 quota=false;await a.clear();calls=[];
 const u=CATALOG[8].image;await Promise.all([a.load(u),a.load(u)]);assert.equal(calls.length,1);
 console.log('Mock storage and network passed: all catalog first loads, zero repeat downloads, clear, failure, quota, duplicate requests');
})().catch(e=>{console.error(e);process.exitCode=1});
