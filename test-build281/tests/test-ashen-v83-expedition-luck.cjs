const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../js/game.js'),'utf8');
function section(start,end){const a=src.indexOf(start),b=src.indexOf(end,a+start.length);assert(a>=0&&b>a,`Nie znaleziono ${start}`);return src.slice(a,b)}
const fn=section('function expeditionDisplayStats(){','function explorationStats(){');
const state={mission:null};let liveLuck=11,reads=0;
const ctx={state,explorationStats:()=>{reads++;return {chance:62,luck:liveLuck,rawLuck:liveLuck,sources:[]}}};
vm.createContext(ctx);vm.runInContext(fn,ctx);
assert.equal(ctx.expeditionDisplayStats().luck,11);assert.equal(reads,1);
const frozen={chance:62,luck:11,rawLuck:11,sources:[{value:11}]};state.mission={id:'outpost',exploration:frozen};liveLuck=200;
for(let i=0;i<5;i++){assert.equal(ctx.expeditionDisplayStats(),frozen);assert.equal(ctx.expeditionDisplayStats().luck,11)}
assert.equal(reads,1,'Podczas wyprawy nie wolno ponownie pobierać bieżącego Szczęścia');
state.mission=null;assert.equal(ctx.expeditionDisplayStats().luck,200);
const screen=section('function missions(){','function ');assert(screen.includes('const stats=expeditionDisplayStats()')&&screen.includes('stats.luck'));assert(!screen.includes('explorationStats()'),'Widok wypraw powinien czytać zamrożoną migawkę');
const run=section('function finish(){','function sync(){');
assert(run.includes('const snapshot=m.exploration||explorationStats()'),'Rozliczenie musi korzystać z migawki');
assert(run.includes('snapshot.rawLuck??snapshot.luck'),'Wartość użyta do łupu musi pochodzić z migawki');
assert(run.includes('modernRarityWeightsFor(loc,luck)'),'Raport musi zapisać tę samą pulę Szczęścia');
assert(run.includes('pickLoot(loc,exploration)'),'Losowanie musi użyć eksploracji z migawki');
const start=section("if(b.dataset.mission){","if(b.dataset.lock){");
assert(start.includes('exploration:explorationStats()')&&start.includes('equipmentSnapshot:zone255MissionSnapshot()'));
assert(src.includes('function zone255EquipmentLocked(){return !!state.mission'));
const loot=section('function pickLoot(loc,exploration=null,forcedCount=null){','const PAGE_KEY=');
assert(loot.includes('exploration?.luck||0')&&loot.includes('state.inventory.push(rolled)'));
const weighting=require('../js/ashen-060-loot.js');const quality=require('../js/ashen-060-quality.js');
// Zweryfikuj rozkład, brak jakości niedostępnych dla lokacji i wzrost szans na lepszy łup.
const pools=['ruins','hospital','outpost'];for(const pool of pools){let prev=0;for(const luck of [0,11,30,80,150,300,999]){const weights=weighting.modernWeights(pool,quality,luck);assert(Math.abs(weights.reduce((a,b)=>a+b,0)-100)<1e-8);const better=weights.slice(1).reduce((a,b)=>a+b,0);assert(better>=prev-1e-8);prev=better;weights.forEach((v,i)=>{if(quality.DROP_POOLS[pool][i]===0)assert.equal(v,0)})}}
console.log('PASS V83: aktywna wyprawa pokazuje zapisane Szczęście, rozliczenie i łup używają migawki, blokada ekwipunku, pule jakości bez regresji');
