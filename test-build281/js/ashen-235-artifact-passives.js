/* ASHEN 235: rzeczywiste, bezwarunkowe premie osadzonych artefaktów.
 * Bez zmian zapisów, PvP i bez efektów warunkowych / ekonomicznych.
 */
(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;
 else root.Ashen235ArtifactPassives=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const PASSIVE=Object.freeze({
  'armor|flat':'armor', 'hp|flat':'hp', 'accuracy|flat':'accuracy',
  'dodge|flat':'dodge', 'endurance|flat':'end'
 });
 function powerTier(value){const n=Number(value);return Number.isInteger(n)&&n>=1&&n<=6?n:1;}
 // The power of a particular instance, not the name of its family or artifact.
 function scaled(value,tier){return Math.round((Number(value)||0)*(1+.12*(powerTier(tier)-1)));}
 function calculate(equip,inventory,catalog,engine,adapter,artifactStock=[]){
  const totals={armor:0,hp:0,accuracy:0,dodge:0,end:0},active=[],pending=[],warnings=[];
  if(!catalog||!engine||!adapter)return {totals,active,pending,warnings:['Moduł artefaktów niedostępny']};
  const byId=new Map((inventory||[]).filter(x=>x&&x.uid).map(x=>[x.uid,x]));
  const items={};const seen=new Set(),instancePowers={};
  const tokens=new Map((artifactStock||[]).filter(x=>x&&x.uid).map(x=>[x.uid,x]));
  const assignedUids=new Set();
  const norm=s=>String(s||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  for(const [slot,uid] of Object.entries(equip||{})){
   if(!uid||seen.has(uid))continue;
   seen.add(uid);
   const item=byId.get(uid),category=adapter.categoryOfGameSlot(slot);
   if(!item||!category||!Number.isInteger(item.socketCapacity)||item.socketCapacity<1||item.socketCapacity>3)continue;
   const names=item.socketedArtifacts,ids=item.socketArtifactUids;
   if(!Array.isArray(names)||!Array.isArray(ids)||names.length!==ids.length||names.length>item.socketCapacity)continue;
   // Fail closed: invalid/stale sockets contribute neither tier-I passives nor resonance.
   const validNames=[],validPowers=[];
   for(let i=0;i<names.length;i++){
    const artifactUid=ids[i],token=tokens.get(artifactUid);
    if(!artifactUid||assignedUids.has(artifactUid)||!token||token.socketItemUid!==item.uid||norm(token.name)!==norm(names[i])){
     warnings.push('Pominięto nieprawidłowe osadzenie artefaktu.');continue;
    }
    assignedUids.add(artifactUid);
    validNames.push(names[i]);validPowers.push(powerTier(token.powerTier));
   }
   if(!validNames.length)continue;
   items[category]={id:item.id,socketCapacity:item.socketCapacity,socketedArtifacts:validNames};
   instancePowers[category]=validPowers;
  }
  if(!Object.keys(items).length)return {totals,active,pending,warnings};
  let result;
  try {result=engine.compute({items},catalog)}catch(err){
   warnings.push('Nieprawidłowa obsada artefaktów: '+String(err?.message||err));
   return {totals,active,pending,warnings};
  }
  const indices={};
  for(const mod of result.modifiers.filter(m=>m.source==='artifact')){
   const index=indices[mod.slot_id]||0;indices[mod.slot_id]=index+1;
   const tier=instancePowers[mod.slot_id]?.[index]||1;
   const key=mod.stat_key+'|'+mod.operation;
   const passiveKey=PASSIVE[key];
   const entry={slot:mod.slot_id,sourceId:mod.source_item_id,key:mod.stat_key,operation:mod.operation,value:passiveKey&&!mod.activation_condition?scaled(mod.value,tier):mod.value,baseValue:mod.value,powerTier:tier,condition:mod.activation_condition||''};
   if(passiveKey&&!entry.condition){totals[passiveKey]+=entry.value;active.push(entry)}
   else pending.push(entry);
  }
  return {totals,active,pending,warnings};
 }
 return Object.freeze({calculate,PASSIVE,powerTier,scaled});
});
