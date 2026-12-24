(function(root){
'use strict';
const VERSION='alpha-1.2';
const MODES=Object.freeze({standard:Object.freeze({name:'Standard',sideSize:10}),wild:Object.freeze({name:'Wild',sideSize:5}),frenzy:Object.freeze({name:'Frenzy',sideSize:0})});
const SETTINGS=Object.freeze({maxSpread:1,mainSize:40,
  strengthRolls:Object.freeze([{min:0,max:2,probability:.10},{min:2.5,max:4,probability:.10},{min:4.5,max:6,probability:.40},{min:6.5,max:7.5,probability:.15},{min:8,max:10,probability:.25}].map(Object.freeze)),
  spreadRolls:Object.freeze([{spread:0,probability:.25},{spread:.5,probability:.45},{spread:1,probability:.30}].map(Object.freeze)),
  unitMultipliers:Object.freeze({3:.70,4:.85,5:.85,6:.75,'7+':.85}),
  mediumTargetWeights:Object.freeze([1,2,3,4]),
  lowRepeatMultiplier:.5,highSelectedMultiplier:1.2,
  spellMultipliers:Object.freeze({fourFive:.85,sixPlus:.70}),
  nonEquipmentMultiplier:.70,
  championAppearanceMultiplier:2
});
function unitMultiplier(card){
  if(card.type!=='Unit')return 1;
  return SETTINGS.unitMultipliers[card.energy>=7?'7+':card.energy]??1;
}
function isEquipment(card){
  return card.equipment===true || (card.cardTypeLabels||[]).some(t=>String(t).toLowerCase()==='equipment') ||
    /\[Equip\]/i.test(card.abilityEffective||card.abilityCorrected||card.abilityOriginal||'');
}
function typeMultiplier(card){
  if(card.type==='Spell')return card.energy>=6?SETTINGS.spellMultipliers.sixPlus:card.energy>=4?SETTINGS.spellMultipliers.fourFive:1;
  if(card.type==='Gear')return isEquipment(card)?1:SETTINGS.nonEquipmentMultiplier;
  return unitMultiplier(card);
}
const excludedBattlefields=new Set(['sfd-207-221','unl-215-219','ogn-276-298','ogn-290-298','ogn-284-298','ogn-285-298','ogn-292-298']);
function battlefieldAllowed(card){return card.type==='Battlefield'&&!excludedBattlefields.has(card.id);}
const raw=root.DRAFT_RATINGS||{cards:[],legends:[]};
const ratingMap=new Map(raw.cards.map(r=>[r.name,r]));
const legendRatings=new Map(raw.legends.map(r=>[r.name,r]));
const ordinary=c=>['Unit','Spell','Gear'].includes(c.type);
function rating(c,legend,mode="wild"){
  const base=ratingMap.get(c.name);
  if(!base||!Number.isFinite(base.strength)||!Number.isFinite(base.appearance))return null;
  // Optional future export format: card entry legendModifiers keyed by legend ID or display name.
  // Absolute effective strength and appearance may be supplied here; The current file contains none.
  const mod=legend&&base.legendModifiers&&(base.legendModifiers[legend.id]||base.legendModifiers[legend.name]);
  const strength=mod?.strength??base.strength;
  if(base.appearance<=0||(base.appearance===50&&mode==="standard"))return null;
  const appearance=(mod?.appearance??base.appearance)*(base.appearance===50&&mode==="frenzy"?2:1);
  if(!Number.isFinite(strength)||strength<0||strength>10||!Number.isFinite(appearance)||appearance<=0)return null;
  return {card:c,strength,appearance:appearance*typeMultiplier(c)*(matches(c,legend)?SETTINGS.championAppearanceMultiplier:1)};
}
function offer(pool,n=3,rng=Math.random){
  const a=pool.slice(),out=[];
  while(a.length&&out.length<n)out.push(a.splice(Math.floor(rng()*a.length),1)[0]);
  return out;
}
function weightedIndex(items,weight,rng){
  const ws=items.map(x=>Math.max(0,weight(x))),total=ws.reduce((a,b)=>a+b,0);
  if(!items.length||!(total>0))return -1;
  let point=rng()*total;
  for(let i=0;i<items.length;i++){point-=ws[i];if(point<0)return i}
  return items.length-1;
}
function weightedSample(items,n,weight,rng){
  const a=items.slice(),out=[];
  while(a.length&&out.length<n){const i=weightedIndex(a,weight,rng);if(i<0)break;out.push(a.splice(i,1)[0]);}
  return out;
}
function matches(c,l){return !!l&&c.type==='Unit'&&c.cardTypeLabels?.includes('Champion')&&(l.tags||[]).some(t=>t!=='Yordle'&&(c.name===t||c.name.startsWith(t+',')||c.name.startsWith(t+' —')))}
function eligible(cards,legend,mode="wild"){
  if(!legend)return [];
  const own=new Set((root.LEGEND_SIGNATURES||{})[legend.id]||[]);
  return cards.filter(c=>ordinary(c)&&rating(c,legend,mode)&&(c.signature?own.has(c.id):c.domains.length===1&&legend.domains.includes(c.domains[0])));
}
// Group cards by their exact effective rating, not rarity or broad tiers.
function legendProfile(cards,legend,pool=eligible(cards,legend),mode="wild"){
  const entries=pool.map(c=>rating(c,legend,mode)).filter(Boolean);
  return Object.assign({legend,entries},preparePatterns(entries,legend));
}
function preparePatterns(entries,legend){
  const groups=new Map();
  for(const e of entries){if(!groups.has(e.strength))groups.set(e.strength,[]);groups.get(e.strength).push(e);}
  const scores=[...groups.keys()].sort((a,b)=>a-b),patterns=[],canComplete=new Set();
  for(let i=0;i<scores.length;i++)for(let j=i;j<scores.length&&scores[j]-scores[i]<=SETTINGS.maxSpread;j++)
    for(let k=j;k<scores.length&&scores[k]-scores[i]<=SETTINGS.maxSpread;k++){
      const slots=[scores[i],scores[j],scores[k]],counts=new Map();
      for(const s of slots)counts.set(s,(counts.get(s)||0)+1);
      if([...counts].some(([s,n])=>groups.get(s).length<n))continue;
      patterns.push({slots,spread:slots[2]-slots[0],mean:(slots[0]+slots[1]+slots[2])/3,
        champ:slots.some(s=>groups.get(s).some(e=>matches(e.card,legend)))});
      for(const s of slots)canComplete.add(s);
    }
  const viable=entries.filter(e=>canComplete.has(e.strength));
  return {groups,patterns,viable,champions:viable.filter(e=>matches(e.card,legend)),
    unavailable:entries.filter(e=>!canComplete.has(e.strength)),options:new Map()};
}
function probabilityRoll(rows,rng){
  let p=rng();for(const row of rows){p-=row.probability;if(p<0)return row}return rows.at(-1);
}
// Independent roll for each offer. No run-specific strengths or corrections.
function randomTarget(rng){
  const band=probabilityRoll(SETTINGS.strengthRolls,rng);
  if(band.min===4.5)return band.min+weightedIndex(SETTINGS.mediumTargetWeights,x=>x,rng)/2;
  return band.min+Math.floor(rng()*(2*(band.max-band.min)+1))/2;
}
function randomSpread(rng){return probabilityRoll(SETTINGS.spreadRolls,rng).spread;}
function repeatMultiplier(entry,history){
  if(entry.strength<=4)return SETTINGS.lowRepeatMultiplier**(history?.lowSeen?.[entry.card.id]||0);
  const high=entry.strength>=8&&history?.highPicked?.[entry.card.id]?SETTINGS.highSelectedMultiplier:1;
  return high*((history?.recentRejected||[]).includes(entry.card.id) ? .65 : 1);
}
const trioKey=cards=>cards.map(c=>c.id).sort().join('|');
function updateHistory(history,choices,selected,legend,mode='wild'){
  const next={lowSeen:{...history?.lowSeen},highPicked:{...history?.highPicked},recent:(history?.recent||[]).slice(),seenTriples:(history?.seenTriples||[]).slice()};
  if(legend&&ordinary(selected)){
    for(const card of choices){
      const r=rating(card,legend,mode);
      if(r&&r.strength<=4)next.lowSeen[card.id]=(next.lowSeen[card.id]||0)+1;
    }
    if(rating(selected,legend,mode)?.strength>=8)next.highPicked[selected.id]=true;
    next.recent.push({selected:selected.id,rejected:choices.filter(c=>c.id!==selected.id).map(c=>c.id)});
    next.recent=next.recent.slice(-3);
    next.seenTriples.push(trioKey(choices));
  }
  const picked=new Set(next.recent.map(x=>x.selected));
  next.recentRejected=[...new Set(next.recent.flatMap(x=>x.rejected))].filter(id=>!picked.has(id));
  return next;
}
function sampleTarget(profile,mandatory,rng,target=randomTarget(rng),history){
  const spread=randomSpread(rng);
  if(!profile.patterns)Object.assign(profile,preparePatterns(profile.entries,profile.legend));
  const key=[mandatory,spread,target].join();
  if(!profile.options.has(key)){
    let best=Infinity,choices=[];
    for(const pattern of profile.patterns){
      if(mandatory&&!pattern.champ)continue;
      const distance=200*Math.abs(pattern.spread-spread)+Math.round(6*Math.abs(pattern.mean-target));
      if(distance<best){best=distance;choices=[];}
      if(distance===best)choices.push(pattern);
    }
    profile.options.set(key,choices);
  }
  const patterns=profile.options.get(key);
  if(!patterns.length)return [];
  const seen=new Set(history?.seenTriples||[]);
  const choose=entries=>entries[weightedIndex(entries,e=>e.appearance*repeatMultiplier(e,history),rng)];
  function draw(pattern){
    const slots=pattern.slots.slice(),selected=[];
    if(mandatory){
      const first=choose([...new Set(slots)].flatMap(s=>profile.groups.get(s).filter(e=>matches(e.card,profile.legend))));
      if(!first)return [];
      selected.push(first);slots.splice(slots.indexOf(first.strength),1);
    }
    for(const s of slots){
      const next=choose(profile.groups.get(s).filter(e=>!selected.includes(e)));
      if(!next)return [];
      selected.push(next);
    }
    return selected.map(e=>e.card);
  }
  let last=[];
  for(let attempt=0;attempt<8;attempt++){
    last=draw(patterns[Math.floor(rng()*patterns.length)]);
    if(last.length===3&&!seen.has(trioKey(last)))return offer(last,3,rng);
  }
  // Exhaust the closest legal patterns only when weighted retries failed.
  // This preserves the target/spread rolls and avoids an identical trio whenever
  // another trio fits those closest patterns.
  for(const p of patterns){
    const [a,b,c]=p.slots.map(s=>profile.groups.get(s));
    for(const x of a)for(const y of b){if(x===y)continue;for(const z of c){
      if(z===x||z===y)continue;
      const list=[x.card,y.card,z.card];
      if(mandatory&&!list.some(card=>matches(card,profile.legend)))continue;
      if(!seen.has(trioKey(list)))return offer(list,3,rng);
    }}
  }
  // When the closest patterns are exhausted, move to the nearest unused
  // legal pattern. The one-point hard cap and eligibility never change.
  const closest=new Set(patterns);
  const alternative=profile.patterns.filter(p=>!closest.has(p)&&(!mandatory||p.champ)).sort((a,b)=>
    (200*Math.abs(a.spread-spread)+Math.abs(a.mean-target))-
    (200*Math.abs(b.spread-spread)+Math.abs(b.mean-target)));
  for(const p of alternative){
    const weighted=draw(p);
    if(weighted.length===3&&!seen.has(trioKey(weighted)))return offer(weighted,3,rng);
    const [a,b,c]=p.slots.map(s=>profile.groups.get(s));
    for(const x of a)for(const y of b){if(x===y)continue;for(const z of c){
      if(z===x||z===y)continue;
      const list=[x.card,y.card,z.card];
      if(mandatory&&!list.some(card=>matches(card,profile.legend)))continue;
      if(!seen.has(trioKey(list)))return offer(list,3,rng);
    }}
  }
  // Only repeat when every legal trio has been exhausted.
  return offer(last,3,rng);
}
function legendWeight(l){
  const champion=(l.tags||[]).filter(t=>t!=='Yordle').at(-1);
  const original=champion&&l.name.startsWith(champion+', ')?l.name.slice(champion.length+2):l.name;
  return legendRatings.get(original)?.appearance??100;
}
function battlefieldPlan(cards,rng,previous=[]){
  const selected=new Set(previous.map(c=>c.id));
  const remaining=offer(cards.filter(c=>battlefieldAllowed(c)&&!selected.has(c.id)),9-previous.length*3,rng);
  const plan=[];
  for(const c of previous)plan.push([c.id]);
  for(let i=0;i<remaining.length;i+=3)plan.push(remaining.slice(i,i+3).map(c=>c.id));
  return plan;
}
function luckTarget(rng,luck=5){
  if(luck===5||rng()>=Math.abs(luck-5)/5)return randomTarget(rng);
  if(luck<5)return rng()<.01?8+Math.floor(rng()*5)/2:Math.floor(rng()*14)/2;
  return rng()<.95?8.5+Math.floor(rng()*4)/2:5+Math.floor(rng()*6)/2;
}
class Draft{
  constructor(cards,legends,rng=Math.random,mode='wild',luck=5,copyLimit=false){
    if(!MODES[mode])throw Error('Unknown game mode');
    this.skipped=[];this.retiredFields=[];this.luck=Number.isInteger(luck)&&luck>=0&&luck<=10?luck:5;this.cards=cards;this.legends=legends;this.rng=rng;this.mode=mode;this.copyLimit=copyLimit===true;this.deck=[];this.sideboard=[];this.battlefields=[];this.battlefieldPlan=battlefieldPlan(cards,rng);this.runes=null;this.chosen=null;this.legend=null;this.pool=[];this.profiles=new Map();this.history={lowSeen:{},highPicked:{},recent:[],seenTriples:[],recentRejected:[]};
    this.choices=weightedSample(legends,3,legendWeight,rng);
  }
  get hasCopyLimit(){return this.mode==='standard'||this.copyLimit}
  get sideSize(){return MODES[this.mode].sideSize}
  get complete(){return this.deck.length===40&&this.sideboard.length===this.sideSize&&this.battlefields.length===3&&!!this.chosen}
  get battlefieldDue(){return !!this.legend&&this.battlefields.length<Math.min(3,Math.floor(this.deck.length/10))}
  get mandatory(){return this.deck.length===39&&!this.chosen}
  get candidates(){return [...new Map(this.deck.filter(c=>matches(c,this.legend)).map(c=>[c.id,c])).values()]}
  capped(deck=this.deck,side=this.sideboard){
    const counts=new Map(),blocked=new Set();
    if(this.hasCopyLimit)for(const c of [...deck,...side]){
      counts.set(c.name,(counts.get(c.name)||0)+1);
      if(counts.get(c.name)>=3)blocked.add(c.name);
    }
    return blocked;
  }
  profileFor(legend,pool,deck=this.deck,side=this.sideboard){
    const blocked=this.capped(deck,side),key=JSON.stringify([legend.id,...[...blocked].sort()]);
    if(!this.profiles.has(key))this.profiles.set(key,legendProfile(this.cards,legend,pool.filter(c=>!blocked.has(c.name)),this.mode));
    return this.profiles.get(key);
  }
  canSide(c){
    if(this.sideboard.length>=this.sideSize)return false;
    if(!this.hasCopyLimit||this.chosen||!matches(c,this.legend))return true;
    const blocked=this.capped(this.deck,[...this.sideboard,c]);
    return this.pool.some(x=>matches(x,this.legend)&&!blocked.has(x.name));
  }
  battlefieldOffer(round){const ids=this.battlefieldPlan[round]||[];return ids.map(id=>this.cards.find(c=>c.id===id)).filter(c=>c&&battlefieldAllowed(c))}
  canPick(c,side=false){return !!c&&this.choices.includes(c)&&!this.complete&&(!this.legend?!side&&this.legends.includes(c):this.battlefieldDue?!side&&this.battlefieldOffer(this.battlefields.length).includes(c):!this.pool.includes(c)||this.capped().has(c.name)?false:this.mandatory?!side&&matches(c,this.legend):side?this.canSide(c):this.deck.length<40)}
  historyAfterPick(card){return updateHistory(this.history,this.choices,card,this.legend,this.mode)}
  nextOffer(deck=this.deck,side=this.sideboard,chosen=this.chosen,pool=this.pool,legend=this.legend,battlefields=this.battlefields,history=this.history){
    if(battlefields.length<Math.min(3,Math.floor(deck.length/10)))return this.battlefieldOffer(battlefields.length);
    if(deck.length===40&&side.length===this.sideSize)return [];
    if(!legend)return weightedSample(this.legends,3,legendWeight,this.rng);
    return sampleTarget(this.profileFor(legend,pool,deck,side),deck.length===39&&!chosen,this.rng,luckTarget(this.rng,this.luck),history);
  }
  previewNext(c,side=false){
    if(!this.canPick(c,side))return [];
    const legend=this.legend||c,pool=this.legend?this.pool:eligible(this.cards,c,this.mode);
    const deck=this.legend&&!side&&!this.battlefieldDue?[...this.deck,c]:this.deck;
    const board=side?[...this.sideboard,c]:this.sideboard;
    const chosen=this.chosen||(!side&&this.legend&&matches(c,legend)?c.id:null);
    return this.nextOffer(deck,board,chosen,pool,legend,this.battlefieldDue?[...this.battlefields,c]:this.battlefields,this.historyAfterPick(c));
  }
  validOffer(choices){
    if(!Array.isArray(choices)||choices.length!==3||new Set(choices.map(c=>c.id)).size!==3)return false;
    if(!this.legend)return choices.every(c=>this.legends.includes(c));
    if(this.battlefieldDue)return choices.every(c=>this.battlefieldOffer(this.battlefields.length).includes(c));
    if(!choices.every(c=>this.pool.includes(c)&&!this.capped().has(c.name)))return false;
    const scores=choices.map(c=>rating(c,this.legend,this.mode)?.strength);
    if(scores.some(s=>!Number.isFinite(s))||Math.max(...scores)-Math.min(...scores)>SETTINGS.maxSpread)return false;
    return !this.mandatory||choices.some(c=>matches(c,this.legend));
  }
  replacementPool(id){
    const current=this.choices.find(c=>c.id===id);
    if(!current||this.complete)return [];
    const others=this.choices.filter(c=>c!==current);
    const excluded=new Set([...this.choices.map(c=>c.id),...this.skipped]);
    if(!this.legend)return this.legends.filter(c=>!excluded.has(c.id)&&legendWeight(c)>0);
    if(this.battlefieldDue){
      const reserved=new Set([...this.battlefieldPlan.flat(),...this.retiredFields]);
      return this.cards.filter(c=>battlefieldAllowed(c)&&!reserved.has(c.id));
    }
    const blocked=this.capped();
    const scores=others.map(c=>rating(c,this.legend,this.mode).strength);
    return this.pool.filter(c=>{
      if(c.type!==current.type||excluded.has(c.id)||blocked.has(c.name))return false;
      if(this.mandatory&&matches(current,this.legend)&&!matches(c,this.legend))return false;
      const strength=rating(c,this.legend,this.mode).strength;
      return Math.max(strength,...scores)-Math.min(strength,...scores)<=SETTINGS.maxSpread;
    });
  }
  replaceCard(id){
    const pool=this.replacementPool(id);
    if(!pool.length)return null;
    const weight=c=>{
      if(!this.legend)return legendWeight(c);
      if(this.battlefieldDue)return 1;
      const r=rating(c,this.legend,this.mode);
      return r.appearance*repeatMultiplier(r,this.history);
    };
    const seen=new Set(this.history.seenTriples);
    const other=this.choices.filter(c=>c.id!==id);
    const fresh=pool.filter(c=>!seen.has(trioKey([...other,c])));
    const [next]=weightedSample(fresh.length?fresh:pool,1,weight,this.rng);
    if(!next)return null;
    if(this.battlefieldDue){
      this.retiredFields.push(id);
      const group=this.battlefieldPlan[this.battlefields.length];
      group[group.indexOf(id)]=next.id;
    }
    this.skipped.push(id);
    this.choices=this.choices.map(c=>c.id===id?next:c);
    return next;
  }
  pick(id,next,side=false){
    const c=this.choices.find(x=>x.id===id);
    if(!c||!this.canPick(c,side))return false;
    this.skipped=[];this.history=this.historyAfterPick(c);
    if(!this.legend){this.legend=c;this.pool=eligible(this.cards,c,this.mode);}
    else if(this.battlefieldDue)this.battlefields.push(c);
    else if(side)this.sideboard.push(c);
    else{this.deck.push(c);if(!this.chosen&&matches(c,this.legend))this.chosen=c.id;}
    this.choices=this.complete?[]:this.validOffer(next)?next:this.nextOffer();
    return true;
  }
  snapshot(){return {skipped:this.skipped.slice(),retiredFields:this.retiredFields.slice(),algorithmVersion:VERSION,luck:this.luck,mode:this.mode,copyLimit:this.copyLimit,legend:this.legend?.id||null,deck:this.deck.map(c=>c.id),sideboard:this.sideboard.map(c=>c.id),chosen:this.chosen,battlefields:this.battlefields.map(c=>c.id),battlefieldPlan:this.battlefieldPlan,runes:this.runes,history:this.history,choices:this.choices.map(c=>c.id)}}
  static restore(cards,legends,data,rng=Math.random){
    if(!data||!Array.isArray(data.choices)||!Array.isArray(data.deck))return null;
    const mode=data.mode||'wild',d=new Draft(cards,legends,rng,mode,data.luck,data.copyLimit===true),map=new Map(cards.map(c=>[c.id,c]));
    const resolve=(ids,max,check=()=>true)=>{if(!Array.isArray(ids)||ids.length>max)throw Error('Invalid save');const list=ids.map(id=>map.get(id));if(list.some(c=>!c||!check(c)))throw Error('Invalid saved card');return list};
    d.legend=data.legend?legends.find(c=>c.id===data.legend):null;if(data.legend&&!d.legend)return null;
    d.pool=eligible(cards,d.legend,mode);d.deck=resolve(data.deck,40,ordinary);d.sideboard=resolve(data.sideboard||[],d.sideSize,ordinary);
    // Preserve old picked battlefields (even if the old version allowed one later banned).
    d.battlefields=resolve(data.battlefields||[],3,c=>c.type==='Battlefield');
    const plan=data.battlefieldPlan,flat=Array.isArray(plan)?plan.flat():[];
    if(Array.isArray(plan)&&plan.length===3&&new Set(flat).size===flat.length&&plan.every((g,i)=>Array.isArray(g)&&g.length===(i<d.battlefields.length&&g.length===1?1:3)&&g.every(id=>battlefieldAllowed(map.get(id)||{} )||(i<d.battlefields.length&&id===d.battlefields[i].id)))&&d.battlefields.every((c,i)=>plan[i].includes(c.id)))d.battlefieldPlan=plan;
    else d.battlefieldPlan=battlefieldPlan(cards,rng,d.battlefields);
    d.chosen=d.candidates.some(c=>c.id===data.chosen)?data.chosen:d.candidates[0]?.id||null;
    if(d.deck.length===40&&!d.chosen)return null;
    d.runes=d.legend&&Array.isArray(data.runes)&&data.runes.length===d.legend.domains.length&&data.runes.every(n=>Number.isInteger(n)&&n>=0)&&data.runes.reduce((a,b)=>a+b,0)===12?data.runes:null;
    d.history=updateHistory(data.history,[],{},null,mode);
    d.skipped=Array.isArray(data.skipped)?data.skipped.slice():[];
    d.retiredFields=Array.isArray(data.retiredFields)?data.retiredFields.slice():[];
    d.choices=resolve(data.choices,3);
    if(d.complete)d.choices=[];else if(!d.validOffer(d.choices)||data.algorithmVersion!==VERSION)d.choices=d.nextOffer();
    return d;
  }
}
function exportDeck(run){if(!run.complete||!run.runes)throw Error('Complete draft and runes first');const chosen=run.candidates.find(c=>c.id===run.chosen),deck=run.deck.slice();deck.splice(deck.findIndex(c=>c.id===run.chosen),1);const lines=cs=>{const m=new Map();for(const c of cs)m.set(c.name,(m.get(c.name)||0)+1);return [...m].sort((a,b)=>a[0].localeCompare(b[0])).map(([n,q])=>q+' '+n).join('\n')};return [['Legend',lines([run.legend])],['Champion',lines([chosen])],['MainDeck',lines(deck)],['Battlefields',lines(run.battlefields)],['Runes',run.legend.domains.map((d,i)=>[run.runes[i],d]).filter(([n])=>n>0).map(([n,d])=>n+' '+d+' Rune').join('\n')],['Sideboard',lines(run.sideboard)]].map(([h,t])=>h+':\n'+t).join('\n\n')}
const api={luckTarget,Draft,offer,eligible,matches,exportDeck,legendProfile,sampleTarget,randomTarget,randomSpread,rating,unitMultiplier,typeMultiplier,isEquipment,battlefieldAllowed,repeatMultiplier,updateHistory,SETTINGS,MODES,VERSION};
if(typeof module!=='undefined')module.exports=api;else root.ArenaEngine=api;
})(globalThis);
