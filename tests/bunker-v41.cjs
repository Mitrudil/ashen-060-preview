const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const game=fs.readFileSync('test-build281/js/game.js','utf8');
const range=(a,b)=>{const i=game.indexOf(a),j=game.indexOf(b,i);assert(i>=0&&j>i);return game.slice(i,j)};
const slots=['right','left','head','extra','extra2','extra3'],emptyEquipment=()=>Object.fromEntries(slots.map(s=>[s,null]));
const a={uid:'a',slot:'hand1'},b={uid:'b',slot:'hand1'},c={uid:'c',slot:'hand2'},d={uid:'d',slot:'extra'};
const base={created:true,level:19,attrs:{int:5},credits:100000,scrap:100000,schematics:100,materials:{czesci:10000,elektronika:10000},bunkerII:{power:2,hydroponics:{level:1,at:0,buffer:{food:0,water:0,medical:0}},communications:{level:1}},companion:'fox',vehicle:'bike',ownedVehicles:['bike'],inventory:[a,b,c,d],equip:{...emptyEquipment(),right:'a'},equipmentPresets:[{name:'B',equip:{right:'b'},companion:'wolf',vehicle:'foot'},{name:'C',equip:{right:'c'}},{name:'D',equip:{extra:'d'}},{name:'E',equip:{right:'a',extra:'d'}},{name:'Missing',equip:{right:'missing'}},{name:'Duplicate',equip:{right:'a',left:'a'}},{name:'Wrong',equip:{head:'b'}},{name:'2H conflict',equip:{right:'c',left:'b'}},{name:'<script>',equip:{right:'a'}}]};
let saved=true,accepted=true,saves=0,int=5,failCalc=false;
const ctx={COMPANIONS:{fox:{name:'Lis'},wolf:{name:'Wilk'}},VEHICLES:[{id:'foot',name:'Pieszo'},{id:'bike',name:'Rower'}],companionId:()=>ctx.state.companion,vehicleDef:()=>({id:ctx.state.vehicle}),isCompanionOwned:()=>true,vehicleOwned34:()=>true,armoryPending42:()=>false,state:structuredClone(base),page:'bunker',roomLevel:id=>ctx.state.rooms?.[id]??3,save:()=>{saves++;return saved},confirm:()=>accepted,render:()=>{},message:'',attrs:()=>({int,per:10,dex:10}),clamp:(n,l,h)=>Math.max(l,Math.min(h,n)),
instance:uid=>ctx.state.inventory.find(x=>x.uid===uid),def:x=>x,itemEquipSlots:x=>x.slot==='hand1'?['right','left']:x.slot==='hand2'?['right']:x.slot==='extra'?['extra','extra2','extra3']:[x.slot],emptyEquipment,escape:s=>String(s).replace(/</g,'&lt;').replace(/>/g,'&gt;'),COMMON_EXPEDITION_DROPS:[{id:"a",w:1},{id:"b",w:1},{id:"d",w:1}],item:id=>base.inventory.find(x=>x.uid===id),zone255EquipmentLocked:()=>false,tutorialActive:()=>false,missionImage:id=>id+'.webp',vehicleTimeFactor:()=>ctx.state.vehicle==='foot'?1:0.6,activeVehicleModule:k=>ctx.state.vehicle==='foot'?0:ctx.state.vehicleModules?.[ctx.state.vehicle]?.[k]||0,petPower:id=>id==='cat'?20:id==='raven'?15:0,travelSeconds:()=>ctx.state.vehicle==='foot'?9:5,locations:[{id:'ruins',name:'Bliska — Ruiny',level:1,enemies:[{name:'Enemy A',hp:45,armor:1,atk:[5,10],acc:4,dodge:4},{name:'Enemy B',hp:52,armor:0,atk:[6,11],acc:4,dodge:3}]},{id:'hospital',name:'Średnia — Szpital',level:4,enemies:[{name:'Enemy C',hp:100,armor:3,atk:[11,19],acc:7,dodge:6}]}],
pveCombatSummary:()=>{if(failCalc)throw Error('preview');const n=ctx.state.equip.right==='b'?20:10;return {attributes:{int},defense:{hp:n},hp:n,armor:2,dodge:3,accuracy:4,crit:5,attacks:1,range:{low:n,high:n+5},stats:{tiers:{}}}},setEngineEffects:()=>({active:[{name:'Set'}]}),luckBreakdown:()=>({sources:[],total:(ctx.state.equip.extra?9:0)+(ctx.state.companion==='fox'?4:0)})};
vm.createContext(ctx);
vm.runInContext(range('const VEHICLE_SPECIALIZATIONS51=','function companionId(){')+range('function vehicleUnlockedStage(','function vehicleMigrateStages34(')+range('function explorationStats(','function explorationRarityWeights(')+range('function missionRewardFactors52(','function aggregateMission411(')+range('const BUNKER_ROOMS=','\nconst BACKUP_KEY')+range('function equipmentPresetSupport50(','function equipmentPresetCurrentlyWorn(')+range('function itemCompareSnapshot(equip,options={}){','function comparisonChange(')+'\nglobalThis.api={floor:n=>{activeBunkerFloor=n},status:bunkerIIStatus37,valid:validBunkerII38,upgrade:commandUpgrade41,select:bunkerUpcomingSelect282,view:()=>bunkerUpcomingOverview(),operations:commandOperations47,loc:id=>{commandLoc41=id},compare:commandCompare41,choose:commandSelect41,selection:commandSelection41,limit:commandLimit41,preset:commandPreset41,metrics:commandMetrics41,test:()=>{bunkerTestOwner30=state},exit:bunkerTestExit30}',ctx);
const api=ctx.api,plain=x=>JSON.parse(JSON.stringify(x));api.floor(2);api.select('command');
assert(api.view().includes('data-command-build41="1"'));assert(!api.view().includes('Enemy A'));assert(!api.choose(0));
accepted=false;assert(!api.upgrade(1));assert.deepEqual(plain(ctx.state),base);accepted=true;saved=false;assert(!api.upgrade(1));assert.deepEqual(plain(ctx.state),base);saved=true;
api.test();assert(!api.upgrade(1));assert(!api.view().includes('data-command-build41'));api.exit();
assert(api.upgrade(1));assert.equal(api.status().used,3);assert(api.view().includes('Operacje poszukiwawcze'));assert(!api.view().includes('Enemy A'));assert(!api.view().includes('<dt>PŻ</dt>'));assert(!api.upgrade(2));
const reconBefore=plain(ctx.state),reconSaves=saves,html1=api.view();
assert(html1.includes('src="ruins.webp"')&&html1.includes('src="hospital.webp"'));
assert(html1.includes('data-command-loc41="ruins" aria-pressed="true"'));
assert(html1.includes('data-command-loc41="hospital" aria-pressed="false"'));
assert(!html1.includes('data-command-view41="operations"'));
assert(!html1.includes('Enemy C'));assert(html1.includes('66,7% → 80%'));assert(html1.includes('Czas operacji <strong>8 s'));
api.loc('hospital');const htmlH=api.view();assert(!htmlH.includes('Enemy C')&&!htmlH.includes('Enemy A'));
assert(htmlH.includes('data-command-loc41="hospital" aria-pressed="true"'));
assert.deepEqual(plain(ctx.state),reconBefore);assert.equal(saves,reconSaves);api.loc('ruins');
ctx.state.level=30;assert(api.upgrade(2));assert(!api.view().includes('Szczegółowe parametry przeciwników dostępne po rozbudowie'));assert(!api.view().includes('data-command-view41="operations"'));assert(api.view().includes('66,7% → 85,7%'));assert(!api.view().includes('<dt>PŻ</dt>'));assert(!api.choose(0));assert(!api.upgrade(3));
ctx.state.level=40;assert(api.upgrade(3));assert.equal(ctx.state.schematics,98);assert.equal(api.status().used,5);assert(!api.upgrade(4));assert(api.view().includes('Planowanie tras między lokacjami'));assert(!api.view().includes('command-level4.webp'));
assert(api.valid(ctx.state.bunkerII));for(const bad of [{power:1,command:{level:6}},{power:0,command:{level:1}},{power:1,command:{level:1,foo:1}},{power:1,communications:{level:3},command:{level:3}}])assert(!api.valid(bad));
for(const i of [4,5,6,7]){assert(api.preset(i).invalid);assert(!api.choose(i));}
const before=plain(ctx.state),equip=ctx.state.equip,prevSaves=saves;assert(api.choose(0));assert(api.choose(1));assert(!api.choose(2));assert.equal(api.selection().limit,2);
assert(api.compare().includes('<td>20</td>'));assert(api.compare().includes('<td>Wilk</td>'));assert(api.compare().includes('<td>Pieszo</td>'));assert.equal(api.metrics(api.preset(0).equip,api.preset(0).config).luck,0);assert.equal(api.metrics(api.preset(1).equip,api.preset(1).config).luck,4);assert(api.compare().includes('&lt;script&gt;'));assert.deepEqual(plain(ctx.state),before);assert.equal(ctx.state.equip,equip);assert.equal(saves,prevSaves);
int=10;assert(api.choose(2));assert(!api.choose(3));int=20;assert(api.choose(3));assert(!api.choose(8));assert.equal(api.selection().chosen.length,4);
int=5;assert.equal(api.selection().chosen.length,2);
failCalc=true;assert.throws(()=>api.metrics(api.preset(0).equip,api.preset(0).config));assert.equal(ctx.state.equip,equip);assert(api.compare().includes('Nie udało'));failCalc=false;assert.deepEqual(plain(ctx.state),before);
ctx.state=structuredClone(ctx.state);assert.equal(api.selection().chosen.length,0);api.test();assert(!api.choose(0));api.exit();
ctx.state.level=45;assert(api.upgrade(4));api.select("command");assert(api.view().includes('data-command-view41="routes"'));assert.equal(api.status().used,6);ctx.state.level=50;assert(api.upgrade(5));assert.equal(api.status().used,7);assert(!api.upgrade(6));
console.log('PASS V41: staged progression, shared capacity, recon, preset validation, INT limits, read-only snapshot incl error recovery, profile isolation, future graphics hidden.');

const css=fs.readFileSync('test-build281/css/bunker-v28.css','utf8'),ownCss=fs.readFileSync('test-build281/css/bunker-v41.css','utf8');
assert.equal((css.match(/:not\(\.b46-location-card\)/g)||[]).length,2);
assert(ownCss.includes('border-image:none!important'));
console.log('PASS V46: illustrated locations, selection, recon gating, no mutation and CSS isolation.');

// V50.1: comparison applies only the support enabled by actual room level.
ctx.state.rooms={sanctuary:2,garage:2};const lockedBefore=plain(ctx.state);
let metrics=api.metrics(api.preset(0).equip,api.preset(0).config);
assert.equal(metrics.companion,'Lis');assert.equal(metrics.vehicle,'Rower');assert.equal(metrics.luck,4);
assert.deepEqual(plain(ctx.state),lockedBefore);
ctx.state.rooms.sanctuary=3;metrics=api.metrics(api.preset(0).equip,api.preset(0).config);
assert.equal(metrics.companion,'Wilk');assert.equal(metrics.vehicle,'Rower');assert.equal(metrics.luck,0);
ctx.state.rooms.garage=3;metrics=api.metrics(api.preset(0).equip,api.preset(0).config);assert.equal(metrics.vehicle,'Pieszo');
console.log('PASS V50.1: compare respects separate room gates.');

// V52: comparison all support and expedition bonuses are evaluated in the selected equipment context.
ctx.state.rooms={sanctuary:3,garage:3,bedroom:1};
ctx.COMPANIONS.cat={name:'Kot'};ctx.COMPANIONS.raven={name:'Kruk'};
ctx.VEHICLES.push({id:'quad',name:'Quad'},{id:'van',name:'Van'},{id:'motorbike',name:'Motocykl'});
ctx.state.ownedVehicles.push('quad','van','motorbike');
ctx.state.vehicleUpgrades={bike:1,quad:2,van:1,motorbike:1};
ctx.state.vehicleModules={bike:{cargo:3,armor:2}};
ctx.state.equipmentPresets[0]={name:'Złom',equip:{right:'b'},companion:'cat',vehicle:'bike'};
ctx.state.equipmentPresets[1]={name:'PD',equip:{right:'c'},companion:'raven',vehicle:'van'};
ctx.state.equipmentPresets[2]={name:'Łup',equip:{extra:'d'},companion:'fox',vehicle:'quad'};
ctx.state.equipmentPresets[3]={name:'Zwiad',equip:{right:'a'},companion:null,vehicle:'motorbike'};
const original52=plain(ctx.state),save52=saves,equip52=ctx.state.equip;
const metric52=i=>api.metrics(api.preset(i).equip,api.preset(i).config);
const bike52=metric52(0),van52=metric52(1),quad52=metric52(2),moto52=metric52(3);
assert.equal(bike52.specialization,'Wyprawy · +20% złomu');assert.ok(Math.abs(bike52.scrapBonus-65.6)<1e-8);assert.equal(bike52.expeditionArmor,4);
assert.ok(Math.abs(van52.xpBonus-28.8)<1e-8);assert.equal(van52.scrapBonus,0);
assert.equal(quad52.luck,17);assert.equal(moto52.explore,bike52.explore+7);
assert.equal(moto52.timeReduction,40);assert.deepEqual(plain(moto52.times),[5,5]);
assert.deepEqual(plain(ctx.state),original52);assert.equal(ctx.state.equip,equip52);assert.equal(saves,save52);
int=20;assert(api.choose(0));assert(api.choose(1));assert(api.choose(2));assert(api.choose(3));
const html52=api.compare();assert.match(html52,/Wyprawy Pustkowi/);assert.match(html52,/Szansa eksploracji/);assert.match(html52,/\+65,6%/);assert.match(html52,/\+28,8%/);assert.match(html52,/\+4 Szczęścia/);assert.match(html52,/Starcia/);
assert.deepEqual(plain(ctx.state),original52);assert.equal(saves,save52);
console.log('PASS V52: progression, multiplicative reward preview, exploration and time, grouped comparison and state isolation.');
