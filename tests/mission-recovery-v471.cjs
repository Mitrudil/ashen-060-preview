const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('test-build281/js/game.js','utf8');
const range=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert(i>=0&&j>i);return src.slice(i,j)};
const state={created:true,inventory:[],reports:[],mission:{id:'ruins',started:1000,ends:4000,durationMs:3000,equipmentSnapshot:{slots:{a:1},version:1},operation47:{group:'weapon',tier:1}}};
let remaining=Infinity,saved='',max=Infinity,publish=0;
const ctx={state,KEY:'active',message:'',missionArchiveItem:0,missionArchivePage:0,missionExpand:{},escape:s=>String(s).replace(/</g,'&lt;'),zone255MissionSnapshot:()=>({version:1,slots:{a:1}}),storyUnlockFirstMission:()=>{},window:{ASHEN_ONLINE:{localChanged:()=>{publish++}}},console:{warn:()=>{}},
 localStorage:{setItem:(k,v)=>{assert.equal(k,'active');if(v.length>max)throw Object.assign(Error('quota'),{name:'QuotaExceededError'});saved=v}},
 resolveMissionStage411:m=>{state.inventory.push({id:'loot'});return {operation47:m.operation47,won:true,drops:[{id:'loot',details:'x'.repeat(10000)}]}}};
vm.createContext(ctx);
vm.runInContext(range('let lastSaveError471=null;','}if(artifactMigrationPending)')+'}\n'+range('function operationLabel47','function validRouteIds411')+range('function missionSnapshotEqual471','function sync()')+'globalThis.api={save,finish,feedback:missionFailure471,html:missionFailureHtml471}',ctx);
const api=ctx.api;assert(api.save());const before=saved;max=before.length;assert.equal(api.finish(),false);assert.equal(saved,before);assert.equal(state.inventory.length,0);assert.equal(publish,1);assert.equal(api.feedback(state.mission).code,'quota');assert(api.html(state.mission).includes('Eksportuj pełną kopię pamięci'));
max=Infinity;assert(api.finish());assert.equal(state.mission,null);assert.equal(state.inventory.length,1);assert.equal(state.reports.length,1);assert.equal(JSON.parse(saved).reports.length,1);assert.equal(publish,2);api.finish();assert.equal(state.reports.length,1);
console.log('PASS V47.1: actual save() + finish() transaction with simulated quota, recovery, no premature sync, no duplicate payout.');
