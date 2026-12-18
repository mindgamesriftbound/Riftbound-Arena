(function(root){
'use strict';
const VERSION='alpha-1.0';
const SETTINGS=Object.freeze({maxSpread:1,mainSize:40,sideSize:5,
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
function rating(c,legend){
  const base=ratingMap.get(c.name);
  if(!base||!Number.isFinite(base.strength)||!Number.isFinite(base.appearance))return null;
  // Optional future export format: card entry legendModifiers keyed by legend ID or display name.
  // Absolute effective strength and appearance may be supplied here; V8 contains none.
  const mod=legend&&base.legendModifiers&&(base.legendModifiers[legend.id]||base.legendModifiers[legend.name]);
  const strength=mod?.strength??base.strength,appearance=mod?.appearance??base.appearance;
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
function eligible(cards,legend){
  if(!legend)return [];
  const own=new Set((root.LEGEND_SIGNATURES||{})[legend.id]||[]);
  return cards.filter(c=>ordinary(c)&&rating(c,legend)&&(c.signature?own.has(c.id):c.domains.length===1&&legend.domains.includes(c.domains[0])));
}
// Group cards by their exact effective rating, not rarity or broad tiers.
function legendProfile(cards,legend,pool=eligible(cards,legend)){
  const entries=pool.map(c=>rating(c,legend)).filter(Boolean);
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
  if(entry.strength>=8&&history?.highPicked?.[entry.card.id])return SETTINGS.highSelectedMultiplier;
  return 1;
}
function updateHistory(history,choices,selected,legend){
  const next={lowSeen:{...history?.lowSeen},highPicked:{...history?.highPicked}};
  if(!legend||!ordinary(selected))return next;
  for(const card of choices){
    const r=rating(card,legend);
    if(r&&r.strength<=4)next.lowSeen[card.id]=(next.lowSeen[card.id]||0)+1;
  }
  if(rating(selected,legend)?.strength>=8)next.highPicked[selected.id]=true;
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
      // Prefer the rolled spread, then the closest available mean.
      // If the requested spread isn't feasible, fall back to the closest one,
      // never exceeding the hard 1-point maximum.
      const distance=200*Math.abs(pattern.spread-spread)+Math.round(6*Math.abs(pattern.mean-target));
      if(distance<best){best=distance;choices=[];}
      if(distance===best)choices.push(pattern);
    }
    profile.options.set(key,choices);
  }
  const patterns=profile.options.get(key);
  if(!patterns.length)return [];
  const pattern=patterns[Math.floor(rng()*patterns.length)],slots=pattern.slots.slice(),selected=[];
  const choose=entries=>entries[weightedIndex(entries,e=>e.appearance*repeatMultiplier(e,history),rng)];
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
  // Shuffle presentation so that positions don't reveal relative ratings.
  return offer(selected.map(e=>e.card),3,rng);
}
function legendWeight(l){
  const champion=(l.tags||[]).filter(t=>t!=='Yordle').at(-1);
  const original=champion&&l.name.startsWith(champion+', ')?l.name.slice(champion.length+2):l.name;
  return legendRatings.get(original)?.appearance??100;
}
class Draft{
  constructor(cards,legends,rng=Math.random){
    this.cards=cards;this.legends=legends;this.rng=rng;this.deck=[];this.sideboard=[];this.battlefields=[];this.runes=null;this.chosen=null;this.legend=null;this.pool=[];this.profiles=new Map();this.history={lowSeen:{},highPicked:{}};
    this.choices=weightedSample(legends,3,legendWeight,rng);
  }
  get complete(){return this.deck.length===40&&this.sideboard.length===5&&this.battlefields.length===3&&!!this.chosen}
  get battlefieldDue(){return !!this.legend&&this.battlefields.length<Math.min(3,Math.floor(this.deck.length/10))}
  get mandatory(){return this.deck.length===39&&!this.chosen}
  get candidates(){return [...new Map(this.deck.filter(c=>matches(c,this.legend)).map(c=>[c.id,c])).values()]}
  profileFor(legend,pool){if(!this.profiles.has(legend.id))this.profiles.set(legend.id,legendProfile(this.cards,legend,pool));return this.profiles.get(legend.id)}
  canPick(c,side=false){return !this.complete&&(!this.legend?!side&&c.type==='Legend':this.battlefieldDue?!side&&battlefieldAllowed(c)&&!this.battlefields.includes(c):!this.pool.includes(c)?false:this.mandatory?!side&&matches(c,this.legend):side?this.sideboard.length<5:this.deck.length<40)}
  historyAfterPick(card){return updateHistory(this.history,this.choices,card,this.legend)}
  nextOffer(deck=this.deck,side=this.sideboard,chosen=this.chosen,pool=this.pool,legend=this.legend,battlefields=this.battlefields,history=this.history){
    if(battlefields.length<Math.min(3,Math.floor(deck.length/10)))return offer(this.cards.filter(c=>battlefieldAllowed(c)&&!battlefields.includes(c)),3,this.rng);
    if(deck.length===40&&side.length===5)return [];
    if(!legend)return weightedSample(this.legends,3,legendWeight,this.rng);
    const profile=this.profileFor(legend,pool),mandatory=deck.length===39&&!chosen;
    return sampleTarget(profile,mandatory,this.rng,undefined,history);
  }
  validOffer(choices){
    if(!Array.isArray(choices)||choices.length!==3||new Set(choices.map(c=>c.id)).size!==3)return false;
    if(!this.legend)return choices.every(c=>this.legends.includes(c));
    if(this.battlefieldDue)return choices.every(c=>battlefieldAllowed(c)&&!this.battlefields.includes(c)&&this.cards.includes(c));
    if(!choices.every(c=>this.pool.includes(c)))return false;
    const scores=choices.map(c=>rating(c,this.legend)?.strength);
    if(scores.some(s=>!Number.isFinite(s))||Math.max(...scores)-Math.min(...scores)>SETTINGS.maxSpread)return false;
    return !this.mandatory||choices.some(c=>matches(c,this.legend));
  }
  pick(id,next,side=false){
    const c=this.choices.find(x=>x.id===id);
    if(!c||!this.canPick(c,side))return false;
    this.history=this.historyAfterPick(c);
    if(!this.legend){this.legend=c;this.pool=eligible(this.cards,c);}
    else if(this.battlefieldDue)this.battlefields.push(c);
    else if(side)this.sideboard.push(c);
    else{this.deck.push(c);if(!this.chosen&&matches(c,this.legend))this.chosen=c.id;}
    this.choices=this.complete?[]:this.validOffer(next)?next:this.nextOffer();
    return true;
  }
}
function exportDeck(run){if(!run.complete||!run.runes)throw Error('Complete draft and runes first');const chosen=run.candidates.find(c=>c.id===run.chosen),deck=run.deck.slice();deck.splice(deck.findIndex(c=>c.id===run.chosen),1);const lines=cs=>{const m=new Map();for(const c of cs)m.set(c.name,(m.get(c.name)||0)+1);return [...m].sort((a,b)=>a[0].localeCompare(b[0])).map(([n,q])=>q+' '+n).join('\n')};return [['Legend',lines([run.legend])],['Champion',lines([chosen])],['MainDeck',lines(deck)],['Battlefields',lines(run.battlefields)],['Runes',run.legend.domains.map((d,i)=>[run.runes[i],d]).filter(([n])=>n>0).map(([n,d])=>n+' '+d+' Rune').join('\n')],['Sideboard',lines(run.sideboard)]].map(([h,t])=>h+':\n'+t).join('\n\n')}
const api={Draft,offer,eligible,matches,exportDeck,legendProfile,sampleTarget,randomTarget,randomSpread,rating,unitMultiplier,typeMultiplier,isEquipment,battlefieldAllowed,repeatMultiplier,updateHistory,SETTINGS,VERSION};
if(typeof module!=='undefined')module.exports=api;else root.ArenaEngine=api;
})(globalThis);
