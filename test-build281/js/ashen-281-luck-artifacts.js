/* ASHEN 281 V77 — Szczęście osadzonych artefaktów Nomadycznych.
 * Tylko poprawne, rozpoznane artefakty w założonych przedmiotach.
 * Rezonans 3/6 oraz 6/6 nie sumuje się. Bez modyfikacji Strefy Anomalii.
 */
(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;
 else root.Ashen281ArtifactLuck=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const FAMILY='Nomadyczny';
 const LUCK_PER_ARTIFACT=1;
 const RESONANCE_LUCK=Object.freeze({3:1,6:3});
 function compute(sources){
  // Pojedynczy UID nie może naliczyć premii kilkukrotnie. Maksymalnie 6
  // najmocniejszych egzemplarzy jednej rodziny bierze udział w rozliczeniu.
  const qualified=(Array.isArray(sources)?sources:[]).filter(s=>
   s?.family===FAMILY&&s?.effect&&typeof s?.name==='string'&&s.name.trim());
  const seen=new Set(),unique=[];
  for(const s of qualified){
   const uid=String(s.uid||'').trim();if(uid&&seen.has(uid))continue;
   if(uid)seen.add(uid);unique.push(s);
  }
  unique.sort((a,b)=>(Number(b.powerTier)||1)-(Number(a.powerTier)||1));
  const count=Math.min(6,unique.length),tier=count>=6?6:count>=3?3:0;
  const artifactLuck=count*LUCK_PER_ARTIFACT;
  const resonanceLuck=RESONANCE_LUCK[tier]||0;
  const parts=[];
  if(artifactLuck)parts.push({name:'Artefakty Nomadyczne — '+count+' osadzonych',value:artifactLuck,kind:'artifact'});
  if(resonanceLuck)parts.push({name:'Rezonans Nomadyczny '+tier+'/6',value:resonanceLuck,kind:'resonance'});
  return {family:FAMILY,count,tier,artifactLuck,resonanceLuck,total:artifactLuck+resonanceLuck,parts};
 }
 return Object.freeze({FAMILY,LUCK_PER_ARTIFACT,RESONANCE_LUCK,compute});
});
