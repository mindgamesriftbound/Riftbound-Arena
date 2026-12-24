// Educational examples only. No impact on ratings, draft offers, or run state.
(()=>{
const legends=[
 {id:'unl-183-219',cards:['ogn-136-298','unl-002-219','unl-097-219','unl-120-219','unl-184-219'],text:'Rengar gives a unit +1 Might for the turn whenever you play a unit. Cards that work especially well with this effect become more desirable in his draft. Prioritize units and effects that help you build pressure and take advantage of that extra Might.'},
 {id:'ogn-263-298',cards:['ogn-083-298','ogn-094-298','ogn-197-298','unl-145-219','sfd-145-221'],text:'Teemo lets you hide a card for one energy instead of one power. Hidden cards therefore become more valuable, as they can preserve your runes for other plays. Look for these synergies when choosing between otherwise similar offers.'},
 {id:'ogn-261-298',cards:['unl-042-219','ven-135-166','unl-176-219','unl-052-219','ogn-262-298'],text:'Leona buffs a friendly unit when you stun one or more enemy units, granting +1 Might to an unbuffed unit. Cards with stun effects naturally synergize with her ability and can provide more value than they would in another Legend’s deck.'}
];
const champions=[
 {id:'unl-141-219',avoid:['unl-112-219','ogn-136-298','ogn-185-298'],okay:['ogn-199-298','rad-107-167'],text:'Evelynn, Entrancing gives you a two-drop that is available from the Champion Zone. You can prioritize fewer ordinary two-drops without overcrowding your early game. Tideturner and Bedeviling Stranger are still worth considering because their Hidden abilities give them a useful role beyond simply being a two-drop.'},
 {id:'rad-020-167',avoid:['sfd-027-221','rad-019-167','sfd-002-221'],okay:['unl-179-219','ogn-234-298'],text:'With an expensive Chosen Champion like Mordekaiser, Twice Slain, you can draft fewer expensive units and focus on a consistent early game. However, some large units provide value beyond being a big threat. Rift Herald can find and help play units, while Harnessed Dragon can remove an enemy unit when played. These different roles make both worth considering despite their high costs.'},
 {id:'unl-079-219',avoid:['ven-047-166','ogn-084-298','ogn-119-298'],okay:['rad-105-167','ogn-087-298'],text:'With Diana, Lunari as your Chosen Champion, you already have a three-drop available. Prioritize other energy costs over ordinary three-drops. Reckless Innovator and Lecturing Yordle are still useful: the former can Accelerate and generate additional value, while the latter draws a card on play. They serve other purposes even if their stats are less impressive.'}
];
const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
function imageCard(id,primary=false){
 const c=window.CATALOG.find(x=>x.id===id),b=make('button','synergy-card'+(primary?' synergy-primary':''));
 b.type='button';b.setAttribute('aria-label',c.name+' — view full card');
 const img=make('img');img.alt=c.name;img.loading='lazy';img.onerror=()=>{img.hidden=true;b.classList.add('synergy-missing')};
 b.append(img,make('span','synergy-card-name',c.name));ArenaArt.assign(img,c.image);
 b.onpointerenter=e=>showPreview(c,e);b.onpointermove=positionPreview;b.onpointerleave=hidePreview;b.onblur=hidePreview;b.onclick=()=>inspectCard(c);return b;
}
function exampleRow(data,champion){
 const row=make('article','synergy-row'),featured=make('div','synergy-featured'),examples=make('div','synergy-examples');
 featured.append(imageCard(data.id,true));row.append(featured,examples);
 function section(label,ids,cls){const group=make('div','synergy-card-group '+cls),grid=make('div','synergy-card-grid');group.style.setProperty('--count',ids.length);group.append(make('h4','',label),grid);ids.forEach(id=>grid.append(imageCard(id)));examples.append(group)}
 if(champion){section('Lower priority',data.avoid,'synergy-avoid');section('Still worth considering',data.okay,'synergy-okay')}else section('Synergy cards',data.cards,'synergy-positive');
 row.append(make('p','synergy-description',data.text));return row;
}
window.renderSynergyGuide=function(panel){
 panel.replaceChildren();
 panel.append(make('h2','','Legend Synergy'),make('p','strength-intro','A card’s strength depends on more than its individual rating. Your Legend’s ability can make certain cards especially valuable. Look for effects that complement your Legend when choosing between the three offered cards.'));
 const high=make('section','synergy-section');high.append(make('h3','','Legend synergies'));legends.forEach(d=>high.append(exampleRow(d,false)));
 high.append(make('p','synergy-summary','Recognizing these synergies makes it easier to decide which of your three offered cards is best for your deck.'));
 const low=make('section','synergy-section synergy-chosen');
 low.append(make('h3','','Chosen Champion considerations'),make('p','strength-intro','Your Chosen Champion is available from the Champion Zone, so it can fill an important role in your deck before your first turn. This means that some cards become less desirable when they duplicate that role. The examples below show three lower-priority cards and two that can still be worth drafting.'));
 champions.forEach(d=>low.append(exampleRow(d,true)));
 low.append(make('p','synergy-summary','These are not strict rules. If your deck is missing an important energy cost, you should still fill that gap. Pay attention to each card’s effect and role, rather than avoiding a card solely because it shares an energy cost with your Champion.'));
 panel.append(high,low);
};
if(typeof module!=='undefined'&&module.exports)module.exports={legends,champions};
})();
