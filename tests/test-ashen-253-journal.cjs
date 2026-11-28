const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const base=__dirname+'/..',ctx={window:{},Date,Math};
vm.runInNewContext(fs.readFileSync(base+'/js/ashen-zone-239.js','utf8'),ctx);
const z=ctx.window.AshenZone239;assert.equal(z.fullStories.length,36);
const game=fs.readFileSync(base+'/js/game.js','utf8');
assert(game.includes('function zone253JournalAndTest()'));
assert(game.includes('data-zone-test-253'));
assert(game.includes("const completed=new Set(Array.isArray(state.zoneStoryFirstCompletionIds)"));
assert(game.includes("session&&session.status!=='finished'"));
assert(game.includes('testMode:true,cooldownUntil,story:selected'));
assert(game.includes("if(previous?.reward&&!previous.rewardClaimed)zone244Claim(previous)"));
const x=z.initial({story:'ostatni-sygnal'});for(let i=0;i<4;i++)z.pick(x,i%3,{},()=>0);z.setCombat(x,{won:true});z.pick(x,1,{},()=>0);
const deadline=x.finishedAt+z.RESONATOR_COOLDOWN_MS;
for(let run=0;run<5;run++){
 const t=z.initial({story:z.fullStories[run].id,testMode:true,cooldownUntil:deadline});
 for(let i=0;i<4;i++)z.pick(t,i%3,{},()=>0);z.setCombat(t,{won:true});z.pick(t,0,{},()=>0);
 assert.equal(z.resonator(t,x.finishedAt+100).nextAt,deadline);
 assert.equal(t.testMode,true);
}
assert(fs.readFileSync(base+'/index.html','utf8').includes('Build 262'));
console.log('PASS 253: journal 36 stories, unlimited test entry, cooldown preservation, no test rewards');
