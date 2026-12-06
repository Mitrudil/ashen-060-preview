/* ASHEN Build 281 V102 — jedna zasada globalnego rezonansu.
 * Liczymy egzemplarze, nie unikalne nazwy, tylko z aktualnie założonych przedmiotów.
 * Do progu i przyszłego skalowania mocy wybieramy maksymalnie sześć najmocniejszych.
 * powerTier: 1..6 (brak pola w starszych zapisach = 1); wyniki nie mutują stanu.
 */
(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;
 else root.Ashen281GlobalResonance=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const normalize=s=>String(s||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 function powerTier(value){const n=Number(value);return Number.isInteger(n)&&n>=1&&n<=6?n:1;}
 function groups(sources,catalog){
  const lookup=new Map();
  for(const entry of catalog||[])if(entry?.artifact&&entry?.family)lookup.set(normalize(entry.artifact),entry.family);
  const buckets=new Map(),seenUids=new Set();
  for(const src of sources||[]){
   if(!src||!src.name)continue;
   const family=lookup.get(normalize(src.name));if(!family)continue;
   // Ten sam fizyczny egzemplarz (UID) może zostać policzony tylko raz.
   const uid=String(src.uid||'').trim();
   if(uid){if(seenUids.has(uid))continue;seenUids.add(uid);}
   if(!buckets.has(family))buckets.set(family,[]);
   buckets.get(family).push({name:src.name,uid,slot:src.slot||'',powerTier:powerTier(src.powerTier)});
  }
  const out=[];
  for(const [family,all] of buckets){
   const ordered=all.sort((a,b)=>b.powerTier-a.powerTier || a.name.localeCompare(b.name,'pl') || a.uid.localeCompare(b.uid));
   const selected=ordered.slice(0,6);
   const count=selected.length;
   out.push({family,total:ordered.length,count,tier:count>=6?6:count>=3?3:0,
    selected,averagePower:count?selected.reduce((sum,x)=>sum+x.powerTier,0)/count:0});
  }
  return out;
 }
 function fromStock(stock,equippedIds,catalog){
  const worn=new Set((equippedIds||[]).filter(Boolean));
  return groups((stock||[]).filter(a=>a&&a.socketItemUid&&worn.has(a.socketItemUid)).map(a=>({
    name:a.name,uid:a.uid,slot:a.socketItemUid,powerTier:a.powerTier
  })),catalog);
 }
 return Object.freeze({groups,fromStock,powerTier});
});
