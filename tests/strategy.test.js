'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
global.window=global;for(const file of ['cards.js','catalog.js','voice-map.js','ratings.js'])require(path.join(__dirname,'..',file));
const E=require('../engine.js'),cards=CATALOG,legends=cards.filter(c=>c.type==='Legend');
const profiles=legends.map(l=>E.legendProfile(cards,l));
function simulate(policy){
 let seed=19791218;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const totals={},bands={},spreads={},means=[];let runs=0,total=0,atLeast7=0,goal=0,curve=0,offered=0;
 for(let i=0;i<legends.length;i++)for(let k=0;k<200;k++){
  let champ=false,sum=0,history={lowSeen:{},highPicked:{}};const count={two:0,three:0,four:0,high:0,otherUnit:0,Spell:0,Gear:0};
  const group=c=>c.type!=='Unit'?c.type:c.energy===2?'two':c.energy===3?'three':c.energy===4?'four':c.energy>=5?'high':'otherUnit';
  const goals={two:8,three:4,four:3,high:5,otherUnit:0,Spell:15,Gear:5};
  for(let n=0;n<40;n++){
   const mandatory=n===39&&!champ;
   const offer=E.sampleTarget(profiles[i],mandatory,rng,undefined,history).map(c=>({c,s:E.rating(c,legends[i]).strength}));
   assert.equal(offer.length,3);
   const strengths=offer.map(x=>x.s),spread=Math.max(...strengths)-Math.min(...strengths);assert(spread<=1);
   spreads[spread]=(spreads[spread]||0)+1;offered+=strengths.reduce((a,b)=>a+b,0);
   const valid=mandatory?offer.filter(x=>E.matches(x.c,legends[i])):offer;
   const best=Math.max(...valid.map(x=>x.s)),goodTwo=valid.filter(x=>group(x.c)==='two'&&x.s>=best-.5);
   let preferred=[];
   if(policy==='prioritize-two')preferred=goodTwo;
   if(policy==='balanced'){
    if(count.two<8&&goodTwo.length)preferred=goodTwo;
    else {
     const remaining=x=>goals[group(x.c)]-count[group(x.c)];
     preferred=valid.filter(x=>x.s>=best-.5&&remaining(x)>0);
     if(!preferred.length)preferred=valid.filter(x=>remaining(x)>0);
     if(preferred.length){const urgency=x=>remaining(x)/goals[group(x.c)],u=Math.max(...preferred.map(urgency));preferred=preferred.filter(x=>urgency(x)===u);}
    }
   }
   const pool=preferred.length?preferred:valid,max=Math.max(...pool.map(x=>x.s)),ties=pool.filter(x=>x.s===max),pick=ties[Math.floor(rng()*ties.length)];
   history=E.updateHistory(history,offer.map(x=>x.c),pick.c,legends[i]);champ||=E.matches(pick.c,legends[i]);sum+=pick.s;count[group(pick.c)]++;
   const band=pick.s<4?'0–3.5':pick.s<6?'4–5.5':pick.s<8?'6–7.5':'8–10';bands[band]=(bands[band]||0)+1;
  }
  assert(champ);const units=count.two+count.three+count.four+count.high+count.otherUnit;
  if(count.two>=7)atLeast7++;if(count.two>=7&&count.two<=9){goal++;if(count.three>=3&&count.three<=6&&count.four>=2&&count.four<=4&&count.high<=6&&units>=18&&units<=22)curve++}
  for(const [key,value] of Object.entries({...count,units}))totals[key]=(totals[key]||0)+value;
  runs++;total+=sum;means.push(sum/40);
 }
 means.sort((a,b)=>a-b);
 return {runs,meanStrength:total/(runs*40),meanOfferedStrength:offered/(runs*120),p05:means[Math.floor(.05*(runs-1))],p95:means[Math.floor(.95*(runs-1))],atLeastSevenTwoDrops:atLeast7/runs,sevenToNineTwoDrops:goal/runs,fullCurve:curve/runs,averageComposition:Object.fromEntries(Object.entries(totals).map(([k,v])=>[k,v/runs])),strengthBands:Object.fromEntries(Object.entries(bands).map(([k,v])=>[k,v/runs])),offerSpreadCounts:spreads};
}
const result=Object.fromEntries(['strongest','prioritize-two','balanced'].map(p=>[p,simulate(p)]));
fs.writeFileSync(path.join(__dirname,'..','strategy-audit.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify(result,null,2));
