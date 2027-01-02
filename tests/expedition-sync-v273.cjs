const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const cloud=fs.readFileSync('test-build281/js/cloud.js','utf8');
const code=cloud.slice(cloud.indexOf('function canonicalSave'),cloud.indexOf('async function restoreIdenticalBinding'))+
 cloud.slice(cloud.indexOf('function differsOnlyByLastRegen'),cloud.indexOf('async function reconnectNewerLocal'));
const q={legacyIndex06:[0,1,1,2,3],gearQuality:r=>({rarity:r,qualitySchema:'ashen-v06',quality:['zwykly','rzadki','epicki','legendarny','mityczny'][r]})};
const ctx={window:{Ashen060Quality:q},Date};vm.createContext(ctx);vm.runInContext(code,ctx);
const base={name:'Kowal',level:5,xp:357,energy:100,lastRegen:Date.now()-90000,inventory:[{uid:'a',id:'mask',rarity:2,upgrade:1},{uid:'b',id:'boot',rarity:3,locked:true},{uid:'c',id:'knife',...q.gearQuality(1)}]};
const local=structuredClone(base);local.lastRegen+=45000;local.inventory[0]={...local.inventory[0],...q.gearQuality(1)};local.inventory[1]={...local.inventory[1],...q.gearQuality(2)};
assert(ctx.qualityMigration273(local,base));assert(!ctx.qualityMigration273({...local,xp:358},base));
assert(!ctx.qualityMigration273({...local,energy:99},base));
for(const [key,value] of [['upgrade',2],['uid','other'],['rarity',4],['quality','mityczny']]){
 const bad=structuredClone(local);bad.inventory[0][key]=value;assert(!ctx.qualityMigration273(bad,base));
}
const bad=structuredClone(local);bad.inventory[2].locked=true;assert(!ctx.qualityMigration273(bad,base));
const dupe=structuredClone(base);dupe.inventory[1]=structuredClone(dupe.inventory[0]);const dupLocal=structuredClone(dupe);dupLocal.inventory[0]={...dupLocal.inventory[0],...q.gearQuality(1)};dupLocal.inventory[1]=structuredClone(dupLocal.inventory[0]);assert(!ctx.qualityMigration273(dupLocal,dupe));
assert(!ctx.qualityMigration273(local,{...base,inventory:base.inventory.slice(0,2)}));
assert.equal(base.inventory[0].rarity,2);
const e=fs.readFileSync('test-build281/js/expeditions.js','utf8');
const block=e.slice(e.indexOf('const online=window.ASHEN_ONLINE;'),e.indexOf('}finally{online.resumeSync();}')+30);
assert(block.indexOf('await online.ensureExpeditionProfile()')<block.indexOf('await online.pauseSync()'));
assert(block.indexOf('await online.pauseSync()')<block.indexOf("await rpc('ashen_expedition_create_prepared'"));
assert(block.indexOf('ASHEN_FACTION_SETTLE_EXPEDITION(result.cost,-1)')<block.indexOf('restoreIdenticalBinding(true)'));
assert(block.includes('finally{online.resumeSync();}'));
assert(cloud.includes('revision=await saveCas(current,revision)'));
console.log('V27.3: strict migration, genuine progress/gear/energy/UID differences rejected, paid support ordering and CAS: OK');
