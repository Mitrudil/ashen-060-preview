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
  const names=new Set();
  for(const s of Array.isArray(sources)?sources:[]){
   if(s?.family!==FAMILY||!s?.effect||typeof s?.name!=='string'||!s.name.trim())continue;
   names.add(s.name.trim());
  }
  const count=names.size,tier=count>=6?6:count>=3?3:0;
  const artifactLuck=count*LUCK_PER_ARTIFACT;
  const resonanceLuck=RESONANCE_LUCK[tier]||0;
  const parts=[];
  if(artifactLuck)parts.push({name:'Artefakty Nomadyczne — '+count+' osadzonych',value:artifactLuck,kind:'artifact'});
  if(resonanceLuck)parts.push({name:'Rezonans Nomadyczny '+tier+'/6',value:resonanceLuck,kind:'resonance'});
  return {family:FAMILY,count,tier,artifactLuck,resonanceLuck,total:artifactLuck+resonanceLuck,parts};
 }
 return Object.freeze({FAMILY,LUCK_PER_ARTIFACT,RESONANCE_LUCK,compute});
});
