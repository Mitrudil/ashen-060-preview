const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const game=fs.readFileSync('test-build281/js/game.js','utf8');
const range=(a,b)=>{const i=game.indexOf(a),j=game.indexOf(b,i);assert(i>=0&&j>i);return game.slice(i,j)};
const slots=['right','left','head','extra','extra2','extra3'],emptyEquipment=()=>Object.fromEntries(slots.map(s=>[s,null]));
const a={uid:'a',slot:'hand1'},b={uid:'b',slot:'hand1'},c={uid:'c',slot:'hand2'},d={uid:'d',slot:'extra'};
const base={created:true,level:19,attrs:{int:5},credits:100000,scrap:100000,schematics:100,materials:{czesci:10000,elektronika:10000},bunkerII:{power:2,hydroponics:{level:1,at:0,buffer:{food:0,water:0,medical:0}},communications:{level:1}},inventory:[a,b,c,d],equip:{...emptyEquipment(),right:'a'},equipmentPresets:[{name:'B',equip:{right:'b'}},{name:'C',equip:{right:'c'}},{name:'D',equip:{extra:'d'}},{name:'E',equip:{right:'a',extra:'d'}},{name:'Missing',equip:{right:'missing'}},{name:'Duplicate',equip:{right:'a',left:'a'}},{name:'Wrong',equip:{head:'b'}},{name:'2H conflict',equip:{right:'c',left:'b'}},{name:'<script>',equip:{right:'a'}}]};
let saved=true,accepted=true,saves=0,int=5,failCalc=false;
const ctx={state:structuredClone(base),page:'bunker',roomLevel:()=>3,save:()=>{saves++;return saved},confirm:()=>accepted,render:()=>{},message:'',attrs:()=>({int}),instance:uid=>ctx.state.inventory.find(x=>x.uid===uid),def:x=>x,itemEquipSlots:x=>x.slot==='hand1'?['right','left']:x.slot==='hand2'?['right']:x.slot==='extra'?['extra','extra2','extra3']:[x.slot],emptyEquipment,escape:s=>String(s).replace(/</g,'&lt;').replace(/>/g,'&gt;'),missionImage:id=>id+'.webp',travelSeconds:()=>5,locations:[{id:'ruins',name:'Bliska — Ruiny',level:1,enemies:[{name:'Enemy A',hp:45,armor:1,atk:[5,10],acc:4,dodge:4},{name:'Enemy B',hp:52,armor:0,atk:[6,11],acc:4,dodge:3}]},{id:'hospital',name:'Średnia — Szpital',level:4,enemies:[{name:'Enemy C',hp:100,armor:3,atk:[11,19],acc:7,dodge:6}]}],
pveCombatSummary:()=>{if(failCalc)throw Error('preview');const n=ctx.state.equip.right==='b'?20:10;return {attributes:{int},defense:{hp:n},hp:n,armor:2,dodge:3,accuracy:4,crit:5,attacks:1,range:{low:n,high:n+5},stats:{tiers:{}}}},setEngineEffects:()=>({active:[{name:'Set'}]}),luckBreakdown:()=>({total:ctx.state.equip.extra?9:0})};
vm.createContext(ctx);
vm.runInContext(range('const BUNKER_ROOMS=','\nconst BACKUP_KEY')+range('function itemCompareSnapshot(equip){','function comparisonChange(')+'\nglobalThis.api={floor:n=>{activeBunkerFloor=n},status:bunkerIIStatus37,valid:validBunkerII38,upgrade:commandUpgrade41,select:bunkerUpcomingSelect282,view:()=>bunkerUpcomingOverview(),recon:commandRecon41,compare:commandCompare41,choose:commandSelect41,selection:commandSelection41,limit:commandLimit41,preset:commandPreset41,metrics:commandMetrics41,test:()=>{bunkerTestOwner30=state},exit:bunkerTestExit30}',ctx);
const api=ctx.api,plain=x=>JSON.parse(JSON.stringify(x));api.floor(2);api.select('command');
assert(api.view().includes('data-command-build41="1"'));assert(!api.view().includes('Enemy A'));assert(!api.choose(0));
accepted=false;assert(!api.upgrade(1));assert.deepEqual(plain(ctx.state),base);accepted=true;saved=false;assert(!api.upgrade(1));assert.deepEqual(plain(ctx.state),base);saved=true;
api.test();assert(!api.upgrade(1));assert(!api.view().includes('data-command-build41'));api.exit();
assert(api.upgrade(1));assert.equal(api.status().used,3);assert(api.view().includes('Enemy A'));assert(!api.view().includes('<dt>PŻ</dt>'));assert(!api.upgrade(2));
ctx.state.level=30;assert(api.upgrade(2));assert(api.view().includes('<dt>PŻ</dt><dd>45'));assert(!api.choose(0));assert(!api.upgrade(3));
ctx.state.level=40;assert(api.upgrade(3));assert.equal(ctx.state.schematics,98);assert.equal(api.status().used,5);assert(!api.upgrade(4));assert(api.view().includes('w przygotowaniu'));assert(!api.view().includes('command-level4.webp'));
assert(api.valid(ctx.state.bunkerII));for(const bad of [{power:1,command:{level:4}},{power:0,command:{level:1}},{power:1,command:{level:1,foo:1}},{power:1,communications:{level:3},command:{level:3}}])assert(!api.valid(bad));
for(const i of [4,5,6,7]){assert(api.preset(i).invalid);assert(!api.choose(i));}
const before=plain(ctx.state),equip=ctx.state.equip,prevSaves=saves;assert(api.choose(0));assert(api.choose(1));assert(!api.choose(2));assert.equal(api.selection().limit,2);
assert(api.compare().includes('<td>20</td>'));assert(api.compare().includes('&lt;script&gt;'));assert.deepEqual(plain(ctx.state),before);assert.equal(ctx.state.equip,equip);assert.equal(saves,prevSaves);
int=10;assert(api.choose(2));assert(!api.choose(3));int=20;assert(api.choose(3));assert(!api.choose(8));assert.equal(api.selection().chosen.length,4);
int=5;assert.equal(api.selection().chosen.length,2);
failCalc=true;assert.throws(()=>api.metrics(api.preset(0).equip));assert.equal(ctx.state.equip,equip);assert(api.compare().includes('Nie udało'));failCalc=false;assert.deepEqual(plain(ctx.state),before);
ctx.state=structuredClone(ctx.state);assert.equal(api.selection().chosen.length,0);api.test();assert(!api.choose(0));api.exit();
console.log('PASS V41: staged progression, shared capacity, recon, preset validation, INT limits, read-only snapshot incl error recovery, profile isolation, future graphics hidden.');
