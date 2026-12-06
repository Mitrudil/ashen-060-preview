/* ASHEN Build 281 V106 — moc znalezisk Strefy Anomalii.
 * Każdy region pozwala wylosować każdą moc I–VI; rozkłady podlegają balansowi.
 * Wynik jest losowany dokładnie raz i utrwalany razem z nagrodą.
 */
(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;
 else root.AshenZone106Power=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const WEIGHTS=Object.freeze([
  Object.freeze([76,17,5,1.5,.4,.1]),
  Object.freeze([40,35,17,6,1.7,.3]),
  Object.freeze([18,30,30,15,6,1]),
  Object.freeze([7,18,29,25,16,5]),
  Object.freeze([2,8,18,27,27,18])
 ]);
 function draw(regionIndex,random=Math.random){
  const index=Math.max(0,Math.min(4,Math.trunc(Number(regionIndex)||0)));
  const weights=WEIGHTS[index];
  const r=Number(random());
  const roll=(Number.isFinite(r)?Math.min(.999999999,Math.max(0,r)):0)*100;
  let sum=0;
  for(let i=0;i<weights.length;i++){sum+=weights[i];if(roll<sum)return i+1;}
  return 6;
 }
 function tier(value){const n=Number(value);return Number.isInteger(n)&&n>=1&&n<=6?n:1;}
 function scale(value,averagePower){
  const avg=Number(averagePower)||1;
  return Math.round((Number(value)||0)*(1+.12*Math.max(0,Math.min(5,avg-1))));
 }
 return Object.freeze({WEIGHTS,draw,tier,scale});
});
