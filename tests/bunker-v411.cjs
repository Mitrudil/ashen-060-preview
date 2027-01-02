const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('test-build281/js/game.js','utf8');
const range=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert(i>=0&&j>i);return src.slice(i,j)};
let now=100000,failFight=false,garage=2,command=3,tutorial=false,saveOK=true,lock={},stageCalls=[],lootCalls=[],resultSeq=[],saveCount=0,snapshot={slots:{a:'x'}};
const initial={created:true,mission:null,missionOutcomePending:false,reports:[],xp:0,scrap:0,battles:0,wins:0,materials:{},cores:0,schematics:0,credits:0,inventory:[]};
const ctx={state:structuredClone(initial),Date:class extends Date{static now(){return now}},locations:['ruins','hospital','outpost'].map((id,i)=>({id,name:id,cost:5*(i+1),xp:[20,20],scrap:[10,10],enemies:[{name:'Enemy'}]})),roomLevel:id=>id==='garage'?garage:1,tutorialActive:()=>tutorial,zone255EquipmentLocked:()=>!!ctx.state.mission||!!lock.locked,commandLevel41:()=>command,bunkerHydroContext38:()=>true,window:{ASHEN_EXPEDITIONS:{equipmentLock:()=>lock}},travelSeconds:l=>l.cost/5+1,explorationStats:()=>({chance:0,luck:0}),zone255MissionSnapshot:()=>snapshot,save:()=>{saveCount++;return saveOK},setPage:()=>{},render:()=>{},message:'',escape:s=>String(s).replace(/</g,"&lt;"),lastSaveError471:null,storyUnlockFirstMission:()=>{},missionArchiveItem:0,missionArchivePage:0,missionExpand:{},rand:(a)=>a,fight:()=>{if(failFight)throw Error('test engine error');return {won:resultSeq.shift()??true,lines:[]}},companionId:()=>null,activeVehicleModule:()=>0,rollAnomaly:()=>null,clamp:(n,a,b)=>Math.max(a,Math.min(b,n)),modernRarityWeightsFor:()=>[100],pickLoot:(l,e,n,t)=>{lootCalls.push(t);const x={name:'Loot'};ctx.state.inventory.push(x);return [x]},lootRecord210:x=>x,gainCompanionXp:()=>{},radioResolve40:(m,won)=>{stageCalls.push({id:m.id,start:m.started,end:m.ends,won});if(won)ctx.state.credits++;return null},levelUp:()=>0,storyForExpedition:()=>({text:'Story',id:'s'}),Math:Object.assign(Object.create(Math),{random:()=>.99})};
vm.createContext(ctx);
vm.runInContext(range('const VEHICLE_SPECIALIZATIONS51=','function companionId(){')+range('function operationLabel47','function validBunkerII38')+range('function resolveMissionStage411','function sync()')+range('let routeOwner411','function missions()')+'globalThis.api={start:missionStart411,finish,valid:validMissionRoute411,validOperation:validMissionOperation47,failure:missionFailure471,html:missionFailureHtml471,eq:missionSnapshotEqual471,saved:validSavedRoutes411,label:missionStageLabel411,total:routeTotal411,limit:routeLimit48,count:routeCountHtml411,runs:routeRuns48,ids:validRouteIds411}',ctx);
const api=ctx.api,plain=x=>JSON.parse(JSON.stringify(x));
command=0;assert.equal(api.limit(),1);assert(!api.start(['ruins','ruins']));assert.equal(api.count(ctx.locations[0]),'');command=1;garage=1;assert(!api.start(['ruins','hospital']));assert(!api.start(Array(6).fill('ruins')));tutorial=true;assert(!api.start(['ruins','ruins']));tutorial=false;
lock={nextLockAt:103999};assert(!api.start(['ruins','ruins']));lock={};saveOK=false;assert(!api.start(['ruins','ruins']));assert.deepEqual(plain(ctx.state),initial);saveOK=true;
assert(api.start(['ruins','ruins']));assert(api.valid(ctx.state.mission));assert(!api.valid({...ctx.state.mission,ends:1}));assert(!api.valid({...ctx.state.mission,route411:[null,null]}));
assert.equal(api.label(ctx.state.mission,102001),'Wyprawa 2/2 · ruins');now=103999;api.finish();assert.equal(ctx.state.reports.length,0);assert.equal(ctx.state.xp,0);assert(!api.start(['ruins']));
now=104001;const before=plain(ctx.state);saveOK=false;api.finish();assert.deepEqual(plain(ctx.state),before);saveOK=true;stageCalls=[];resultSeq=[true,false];snapshot={slots:{a:'y'}};api.finish();assert.deepEqual(plain(ctx.state),before);snapshot={slots:{a:'x'}};api.finish();
assert.equal(ctx.state.mission,null);assert.equal(ctx.state.reports.length,1);const r=ctx.state.reports[0];assert.equal(r.route411.length,2);assert.equal(r.xp,23);assert.equal(r.scrap,10);assert.equal(r.drops.length,1);assert.equal(ctx.state.credits,1);assert.equal(ctx.state.battles,2);assert.equal(ctx.state.wins,1);
assert.deepEqual(stageCalls,[{id:'ruins',start:100000,end:102000,won:true},{id:'ruins',start:102000,end:104000,won:false}]);api.finish();assert.equal(ctx.state.reports.length,1);
command=4;assert(api.start(['ruins','outpost','hospital']));assert.equal(ctx.state.mission.durationMs,9000);assert.equal(api.total(['ruins','outpost','hospital']).energy,30);now+=20000;api.finish();assert.equal(ctx.state.reports.length,2);assert.equal(ctx.state.reports[0].route411.length,3);
assert(api.saved({level:5,routes:[{name:'A',ids:['ruins','hospital']}]}));assert(!api.saved({level:4,routes:[]}));assert(!api.saved({level:5,routes:[{name:'A',ids:['ruins','bad']}]}));
garage=1;assert(api.start(['ruins']));now+=2000;api.finish();assert(!ctx.state.reports[0].route411);
console.log('PASS V41.1: gate, mixed routes, energy display, offline completion, stage chronology/radio, single aggregate, rollback, snapshot and replay, legacy single mission, route validation.');

// V47 operation: one mission, frozen category and tier, standard report lifecycle.
now+=1000;command=0;assert(!api.start(['ruins'],'weapon'));command=1;
tutorial=true;assert(!api.start(['ruins'],'weapon'));tutorial=false;
assert(!api.start(['ruins'],'unknown'));assert(!api.start(['ruins','hospital'],'weapon'));
lock={nextLockAt:now+2999};assert(!api.start(['ruins'],'weapon'));lock={};
const preOp=plain(ctx.state);saveOK=false;assert(!api.start(['ruins'],'weapon'));assert.deepEqual(plain(ctx.state),preOp);saveOK=true;
assert(api.start(['ruins'],'weapon'));assert(api.validOperation(ctx.state.mission));assert.equal(ctx.state.mission.durationMs,3000);assert.equal(ctx.state.mission.operation47.tier,1);assert(!api.start(['hospital'],'armor'));assert(api.label(ctx.state.mission).includes('Broń'));assert(!api.validOperation({...ctx.state.mission,route411:[]}));assert(!api.validOperation({...ctx.state.mission,operation47:{group:'weapon',tier:3}}));
command=2;now+=3000;lootCalls=[];resultSeq=[true];saveOK=false;const opActive=plain(ctx.state);api.finish();assert.deepEqual(plain(ctx.state),opActive);saveOK=true;
lootCalls=[];api.finish();assert.equal(ctx.state.mission,null);assert.deepEqual(plain(lootCalls[0]),{group:'weapon',tier:1});assert.deepEqual(plain(ctx.state.reports[0].operation47),{group:'weapon',tier:1});
assert(api.start(['hospital'],'accessory'));assert.equal(ctx.state.mission.operation47.tier,2);now+=ctx.state.mission.durationMs;resultSeq=[false];lootCalls=[];api.finish();assert.equal(lootCalls.length,0);assert.equal(ctx.state.reports[0].drops.length,0);
console.log('PASS V47: operation gates, collision, frozen tier, rollback, reward and failure.');

// V47.1: same snapshot after JSONB key reordering; never accept actual changes.
assert(api.eq({z:1,a:{b:3,c:4}},{a:{c:4,b:3},z:1}));assert(!api.eq({a:[1,2]},{a:[2,1]}));assert(!api.eq({a:1},{a:2}));
command=2;snapshot={version:1,slots:{a:{uid:'x',sockets:[],upgrade:0}},dominantHand:'right'};
assert(api.start(['ruins'],'weapon'));const active=plain(ctx.state),reportsBefore=ctx.state.reports.length;
now+=ctx.state.mission.durationMs;snapshot={dominantHand:'right',slots:{a:{upgrade:0,sockets:[],uid:'x'}},version:1};
saveOK=false;ctx.lastSaveError471={name:'QuotaExceededError'};api.finish();assert.deepEqual(plain(ctx.state),active);assert.equal(api.failure(ctx.state.mission).code,'quota');assert(api.html(ctx.state.mission).includes('Pamięć przeglądarki'));assert(api.html(ctx.state.mission).includes('data-mission-retry471'));
saveOK=true;ctx.lastSaveError471=null;failFight=true;api.finish();assert.deepEqual(plain(ctx.state),active);assert.equal(api.failure(ctx.state.mission).code,'engine');assert(api.html(ctx.state.mission).includes('test engine error'));
failFight=false;snapshot.slots.a.uid='changed';api.finish();assert.equal(api.failure(ctx.state.mission).code,'snapshot');assert.deepEqual(plain(ctx.state),active);
snapshot.slots.a.uid='x';api.finish();assert.equal(ctx.state.mission,null);assert.equal(ctx.state.reports.length,reportsBefore+1);assert.equal(api.failure(active.mission),null);api.finish();assert.equal(ctx.state.reports.length,reportsBefore+1);
console.log('PASS V47.1: real mismatch blocked; reordered object accepted; quota and engine diagnostics, retry, no duplication.');

// V48: Command centre grants 5/10/15/20/25 repeat slots, not the garage.
garage=0;
for(let level=1;level<=5;level++){
 command=level;
 const max=level*5,ids=Array(max).fill('ruins');
 assert.equal(api.limit(),max);
 assert(api.count(ctx.locations[0]).includes('Liczba wypraw'));
 assert(api.count(ctx.locations[0]).includes('1 / '+max));
 assert(api.count(ctx.locations[0]).includes('data-route-count411="ruins:'+max+'"'));
 assert(!api.start([...ids,'ruins']));
 if(level<4)assert(!api.start(['ruins','hospital']));
 else ids[max-1]='hospital';
 assert(api.start(ids));assert(api.valid(ctx.state.mission));
 assert.equal(ctx.state.mission.route411.length,max);
 const active=plain(ctx.state.mission),before=ctx.state.reports.length,battles=ctx.state.battles;
 assert.equal(api.total(ids).energy,level>=4?max*5+5:max*5);
 assert.equal(api.total(ids).ms,active.durationMs);
 now=active.ends+1;stageCalls=[];resultSeq=[];api.finish();
 assert.equal(ctx.state.mission,null);assert.equal(ctx.state.reports.length,before+1);
 assert.equal(ctx.state.reports[0].route411.length,max);assert.equal(stageCalls.length,max);
 assert.equal(ctx.state.battles,battles+max);api.finish();assert.equal(ctx.state.battles,battles+max);
 if(level===5)console.log('25-stage stub report JSON bytes:',Buffer.byteLength(JSON.stringify(ctx.state.reports[0])));
}
assert(api.saved({level:5,routes:[{name:'Max',ids:Array(25).fill('ruins')}]}));
assert(!api.saved({level:5,routes:[{name:'Too long',ids:Array(26).fill('ruins')}]}));
assert.deepEqual(plain(api.runs(['ruins','ruins','hospital','ruins'])),[{id:'ruins',count:2,end:1},{id:'hospital',count:1,end:2},{id:'ruins',count:1,end:3}]);
// Old active route must finish even without newly required facility.
command=5;assert(api.start(['ruins','ruins']));command=0;now=ctx.state.mission.ends+1;api.finish();assert.equal(ctx.state.mission,null);
assert(!api.start(['ruins','ruins']));assert(!api.ids(Array(26).fill('ruins')));
console.log('PASS V48: command-gated limits, no garage gate, 25 independent offline results, mixed order, old active route, saved route cap and no duplicate rewards.');
// V51: frozen mission selection drives rewards, only on victory, no retroactive or unowned bonus.
ctx.state.ownedVehicles=['foot','bike','van','apc'];
const resolve=(id,won=true,stage)=>{resultSeq=[won];ctx.state.vehicle='foot';ctx.testMission={id:'ruins',started:now,ends:now+2000,exploration:{chance:0,luck:0,...(id?{vehicle51:id}:{}),...(stage===undefined?{}:{vehicleStage511:stage})}};return vm.runInContext('resolveMissionStage411(testMission)',ctx)};
assert.equal(resolve('bike').scrap,13);
assert.equal(resolve('van').xp,24);
assert.equal(resolve('van',false).xp,3);
assert.equal(resolve('bike',false).scrap,0);
assert.equal(resolve(null).scrap,10);
assert.equal(resolve('motorbike').transport51,undefined);
assert.equal(resolve('apc').scrap,10);
assert.equal(resolve('bike').transport51.label,'+30% złomu');
console.log('PASS V51 mission rewards: frozen selection, win only, ordinary missions and invalid/unowned ids.');

// V51.1: stages fixed at start, V51 saves without stage preserve full rewards.
ctx.state.vehicleUpgrades={bike:2,van:2};
for(let stage=0;stage<3;stage++){
 assert.equal(resolve('bike',true,stage).scrap,11+stage);
 assert.equal(resolve('van',true,stage).xp,[21,23,24][stage]);
 assert.equal(resolve('van',false,stage).xp,3);
}
assert.equal(resolve('bike',true).scrap,13);
assert.equal(resolve('bike',true,9).scrap,10);
ctx.state.vehicleUpgrades={bike:0};assert.equal(resolve('bike',true,2).scrap,13);
console.log('PASS V51.1: stage snapshot, historical V51 rewards, invalid stages, no retroactive rebalancing.');
// Real exploration snapshot on start, including mixed route / operation.
ctx.attrs=()=>({per:10,int:10,dex:10});ctx.luckBreakdown=()=>({total:0,sources:[]});ctx.vehicleDef=()=>({id:ctx.state.vehicle,name:ctx.state.vehicle});
vm.runInContext(range('function vehicleUnlockedStage(','function vehicleMigrateStages34(')+range('function explorationStats(','function explorationRarityWeights('),ctx);
command=5;ctx.state.vehicle='bike';ctx.state.vehicleUpgrades={bike:0};
assert(api.start(['ruins','hospital']));
assert.equal(ctx.state.mission.exploration.vehicleStage511,0);
ctx.state.vehicleUpgrades.bike=2; // deliberately simulate old state migration, not allowed through UI.
now=ctx.state.mission.ends+1;resultSeq=[];api.finish();
assert.equal(ctx.state.reports[0].route411.length,2);
assert.equal(ctx.state.reports[0].route411[0].scrap,11);
assert.equal(ctx.state.reports[0].route411[1].scrap,11);
ctx.state.vehicle='van';ctx.state.vehicleUpgrades.van=1;
assert(api.start(['ruins'],'weapon'));assert.equal(ctx.state.mission.exploration.vehicleStage511,1);
now=ctx.state.mission.ends+1;resultSeq=[true];api.finish();assert.equal(ctx.state.reports[0].xp,23);
console.log('PASS V51.1: actual mission start freezes stage through route and operation.');
// V52: reward arithmetic remains identical, including fractional intermediate values.
for(const base of [0,1,7,10,20,99,150,241])for(const bedroom of [1,3,5])for(const pet of [0,7.3,18.127])for(const stage of [0,1,2]){
 const xp=[1+.03*(bedroom-1),1+pet/100,1+[5,12,20][stage]/100],scrap=[1+pet/100,1+stage*.05,1+[10,20,30][stage]/100];
 assert.equal(ctx.missionRewardAmount52(base,xp),Math.ceil(base*xp[0]*xp[1]*xp[2]));
 assert.equal(ctx.missionRewardAmount52(base,scrap),Math.ceil(base*scrap[0]*scrap[1]*scrap[2]));
}
console.log('PASS V52: original sequential arithmetic preserved, including fractional bonuses and rounding.');
