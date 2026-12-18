'use strict';
// Entirely illustrative sample data for demonstrating the draft engine.
(()=> {
 const domains=['Ember','Grove','Tide','Dawn','Twilight','Stone'];
 const cards=[],ratings=[],legends=[];
 function add(card,strength,appearance=100){cards.push(card);ratings.push({name:card.name,strength,appearance});}
 for(let d=0;d<domains.length;d++){
  const domain=domains[d];
  for(let s=0;s<=20;s++)for(let i=0;i<4;i++){
   const type=i<2?'Unit':i===2?'Spell':'Gear',energy=type==='Unit'?2+(s+i+d)%6:type==='Spell'?1+(s+d)%7:(s+d)%5;
   add({id:'demo-'+d+'-'+s+'-'+i,name:domain+' '+type+' '+String(s*4+i+1).padStart(2,'0'),type,domains:[domain],energy,equipment:type==='Gear'&&s%2===0,cardTypeLabels:[type]},s/2);
  }
  const name='Vanguard '+(d+1);
  const legend={id:'legend-'+d,name:name+', Draft Leader',type:'Legend',domains:[domain,domains[(d+1)%6]],tags:[name]};
  legends.push(legend);
  add({id:'champ-'+d,name:name,type:'Unit',domains:[domain],energy:3,cardTypeLabels:['Unit','Champion']},6.5);
 }
 for(let i=0;i<15;i++)cards.push({id:'field-'+i,name:'Trial Ground '+(i+1),type:'Battlefield',domains:[]});
 window.DEMO_CARDS=cards;window.DEMO_LEGENDS=legends;window.DRAFT_RATINGS={cards:ratings,legends:[]};window.LEGEND_SIGNATURES={};
})();
