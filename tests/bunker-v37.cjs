const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const game=fs.readFileSync('test-build281/js/game.js','utf8');
const range=(a,b)=>{const i=game.indexOf(a),j=game.indexOf(b,i);assert(i>=0&&j>i);return game.slice(i,j)};
const ids=['bedroom','storage','workshop','sanctuary','garage','infirmary'];
const base={created:true,level:19,rooms:Object.fromEntries(ids.map(k=>[k,3])),roomUnlocked:Object.fromEntries(ids.map(k=>[k,5])),credits:100000,scrap:100000,schematics:100,materials:{czesci:10000,elektronika:10000,food:90}};
let saved=0,renders=0,accepted=true,successful=true;
const ctx={materialLabels:{food:'Żywność',water:'Woda',medical:'Medyczne'},state:structuredClone(base),page:'bunker',roomLevel:id=>ctx.state.rooms[id]||1,save:()=>{saved++;return successful},confirm:()=>accepted,render:()=>renders++,message:''};vm.createContext(ctx);
vm.runInContext(range('const BUNKER_ROOMS=','\nconst BACKUP_KEY')+'\nglobalThis.api={status:bunkerIIStatus37,html:bunkerUpcomingOverview,select:bunkerUpcomingSelect282,upgrade:bunkerPowerUpgrade37,allowed:bunkerPowerAllowed37,cost:bunkerPowerCost37,panel:bunkerPowerPanel37,test:()=>{bunkerTestOwner30=state},exit:bunkerTestExit30,preview:bunkerUpcomingSet282,floor:n=>{activeBunkerFloor=n}}',ctx);
const a=ctx.api;a.floor(2);ctx.state.rooms.garage=2;
assert.equal(a.status().ready,5);assert(!a.status().open);assert(!a.allowed(1));assert(!a.upgrade(1));assert.equal(saved,0);assert(a.html().includes('5/6'));
a.test();a.preview('power',5);assert(a.html().includes('power-level5.webp'));assert(!a.upgrade(1));a.exit();assert(!a.html().includes('power-level5.webp'));
ctx.state=structuredClone(base);a.select('power');assert(a.status().open);assert(a.allowed(1));assert(a.html().includes('data-bunker-power37="1"'));assert.deepEqual(ctx.state,base);
accepted=false;assert(!a.upgrade(1));assert.deepEqual(ctx.state,base);assert.equal(saved,0);accepted=true;
successful=false;assert(!a.upgrade(1));assert.deepEqual(ctx.state,base);assert.equal(saved,1);successful=true;
ctx.state.credits=0;assert(!a.upgrade(1));ctx.state.credits=base.credits;
a.test();assert(!a.upgrade(1));assert(!a.html().includes('data-bunker-power37'));a.exit();
assert(!a.upgrade(2));assert(a.upgrade(1));assert.equal(ctx.state.credits,base.credits-1800);assert.equal(ctx.state.scrap,base.scrap-650);assert.equal(ctx.state.materials.czesci,9910);assert.equal(ctx.state.materials.elektronika,9940);assert.equal(ctx.state.materials.food,90);assert.equal(a.status().capacity,5);assert.equal(a.status().free,5);assert.equal(a.status().used,0);assert(!a.upgrade(1));assert(!a.upgrade(2));
for(const [target,lvl] of [[2,30],[3,40],[4,50],[5,60]]){
 ctx.state.level=lvl-1;assert(!a.allowed(target));ctx.state.level=lvl;
 const old=structuredClone(ctx.state);assert(a.allowed(target));assert(a.upgrade(target));
 for(const [k,v] of a.cost(target)){const material=['czesci','elektronika'].includes(k);assert.equal(material?ctx.state.materials[k]:ctx.state[k],(material?old.materials[k]:old[k])-v);}
 assert.equal(a.status().capacity,target*5);assert(a.html().includes('power-level'+target+'.webp'));if(target<5)assert(!a.html().includes('power-level'+(target+1)+'.webp'));
}
assert(!a.upgrade(6));assert(!a.html().includes('data-bunker-power37'));assert.equal(a.status().free,25);
assert(a.panel(a.status()).includes('Bilans mocy'));
assert(!a.panel(a.status()).includes('Następny poziom'));
const prior=structuredClone(ctx.state);
ctx.state.bunkerII={power:1,communications:{level:1},armory:{level:1},anomalyLab:{level:1},command:{level:1},hydroponics:{level:1,at:0,buffer:{food:0,water:0,medical:0}}};
assert.equal(a.status().used,5);assert.equal(a.status().free,0);
ctx.state.level=19;
const full=structuredClone(ctx.state),panel=a.panel(a.status());
assert(panel.includes('Wykorzystana moc 5 z 5'));assert(panel.includes('Brak wolnej mocy'));
assert(panel.includes('0 → 5'));assert(panel.includes('✕ Poziom postaci: 19 / 30'));assert(panel.includes('data-bunker-power37="2" disabled'));
assert.equal((panel.match(/class="b49-consumer"/g)||[]).length,5);
for(const name of ['Centrum łączności','Centrum dowodzenia','Zbrojownia','Hydroponika','Laboratorium Anomalii'])assert(panel.includes(name));
assert.deepEqual(JSON.parse(JSON.stringify(ctx.state)),full);
ctx.state.bunkerII.power=2;const reserve=a.panel(a.status());assert(reserve.includes('Wykorzystana moc 5 z 10'));assert(reserve.includes('5 → 10'));assert(!reserve.includes('Brak wolnej mocy'));
ctx.state=prior;
for(const id of ['armory']){a.select(id);assert(a.html().includes('data-armory-build42'));assert(!a.html().includes('data-bunker-power37'));assert(!a.html().includes(id+'-level2.webp'));}
ctx.state.rooms.garage=1;assert(a.status().open);assert.equal(a.status().power,5);
const persisted=JSON.parse(JSON.stringify(ctx.state));ctx.state=persisted;assert.equal(a.status().power,5);assert.deepEqual(ctx.state,persisted);
assert.equal(saved,6);assert.equal(renders,6);
console.log('PASS V37: actual unlock, stages, capacity, per-resource debits, cancellation, rollback, profile isolation, preview without mutation, hidden future imagery.');
