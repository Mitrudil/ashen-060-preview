const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const base=__dirname+'/..',src=fs.readFileSync(base+'/js/expeditions.js','utf8'),g=fs.readFileSync(base+'/js/game.js','utf8');
const handlers={},client={rpc:async(name)=>({data:name==='ashen_expedition_state'?state:{} ,error:null})};
let uid='user-1',state={active_expeditions:[{id:17,participants:[{user_id:'user-1'}]}]};
const sandbox={console,confirm:()=>true,window:{ASHEN_CLOUD:{getClient:()=>client,getSession:()=>({user:{id:uid}}),getProjectUrl:()=>"test",getBoundSlot:()=>null,currentSlot:()=>null}},document:{addEventListener:(e,fn)=>handlers[e]=fn,querySelector:()=>null},setInterval:()=>{}};
vm.runInNewContext(src,sandbox);
const m=sandbox.window.ASHEN_EXPEDITIONS;
(async()=>{
assert.equal(m.equipmentLock().locked,false);
await m.refresh();assert.equal(m.equipmentLock().locked,true);assert.equal(Number(m.equipmentLock().ids[0]),17);
// A pending application or an unrelated participant never triggers a lock.
state={active_expeditions:[{id:18,participants:[{user_id:'someone-else'}]}]};await m.refresh();assert.equal(m.equipmentLock().locked,false);
// Keep previous confirmed lock when a subsequent RPC fails (no false unlock).
state={active_expeditions:[{id:19,participants:[{user_id:'user-1'}]}]};await m.refresh();assert.equal(m.equipmentLock().locked,true);
client.rpc=async()=>({data:null,error:{message:'Offline'}});await m.refresh();assert.equal(m.equipmentLock().locked,true);assert.equal(m.equipmentLock().stale,true);
// An account switch must never inherit someone else's lock.
uid='user-2';assert.equal(m.equipmentLock().locked,false);
assert(g.includes('!!window.ASHEN_EXPEDITIONS?.equipmentLock?.().locked'));
assert(g.includes('🔒 Ekwipunek zablokowany — ekspedycja klanowa'));
assert(fs.readFileSync(base+'/index.html','utf8').includes('Build 258'));
console.log('PASS 256: accepted clan participant UI guard, status refresh, stale server, account isolation');
})().catch(e=>{console.error(e);process.exit(1)});
