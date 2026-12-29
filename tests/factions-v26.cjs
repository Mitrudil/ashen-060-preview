const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const events={},inputs={'base-kind':{},'base-amount':{focus(){},scrollIntoView(){}}};
let data={clan:{tag:'SP',name:'Strażnicy'},my_role:'leader',members:[{name:'M',user_id:'me',level:14},{name:'K',user_id:'k',role:'officer',level:5}]};
const base={levels:{kitchen:1},stock:{scrap:10,water:58},history:Array.from({length:30},(_,i)=>({action:i%2?'build':'deposit',name:'M',level:1,kind:'water',at:0}))};
let calls=0;
const ctx={window:{ASHEN_CLOUD:{getClient:()=>({rpc:async name=>{calls++;return {data:({ashen_clan_state:data,ashen_faction_base_state:base,ashen_expedition_state:{}})[name]}}}),getProjectUrl:()=>'',getSession:()=>({user:{id:'me'}}),currentSlot:()=>1,getBoundSlot:()=>1}},document:{addEventListener:(k,f)=>events[k]=f,getElementById:k=>inputs[k],querySelector:()=>null}};
for(const file of ['ashen-faction-visual','clans'])vm.runInNewContext(fs.readFileSync('test-build281/js/'+file+'.js','utf8'),ctx);
const api=ctx.window.ASHEN_CLANS,html=()=>api.html(),click=dataset=>events.click({target:{closest:()=>({dataset,hasAttribute:k=>k==='data-faction-preview-reset'&&dataset.reset})}}),go=f26=>click({f26});
(async()=>{
await api.refresh();
assert.equal(html().match(/class="ashen-v145-plain module26"/g).length,6);
assert.equal(html().match(/data-base-build=/g).length,1);
assert(!html().includes('faction-base-scene'));assert(!html().includes('Widok osady'));
go('pan');assert(html().includes('faction-base-scene'));assert(html().indexOf('data-lab26')<html().indexOf('faction-base-scene'));assert(html().includes('class="grid26"'));click({factionPlot:'kitchen'});assert(html().includes('+2% PŻ → +4% PŻ'));
const scene=()=>html().match(/<figure class="scene26"[^>]*>([\s\S]*?)<\/figure>/)[1];
assert(html().indexOf('class="grid26"')<html().indexOf('class="scene26"'));
assert(html().indexOf('class="scene26"')<html().indexOf('data-lab26'));
assert(scene().includes('kitchen-1.webp')&&!scene().includes('Rzeczywisty'));
assert(scene().indexOf('<figcaption')<scene().indexOf('class="art26"'));
assert(html().indexOf('</figure>')<html().indexOf('class="inspect26"'));
assert(html().indexOf('class="inspect26"')<html().indexOf('data-lab26'));
for(let i=0;i<6;i++){click({factionPreviewAll:String(i)});assert(!html().includes('data-base-build'));assert(html().includes('Rzeczywisty poziom 1/5'));
 for(const id of ['command','warehouse','radio','kitchen','clinic','workshop']){
  click({factionPlot:id});
  const path='assets/faction/v262/'+id+'-'+(i||1)+'.webp';
  assert(html().includes('class="'+(i?'':'future26')+'" src="./'+path+'"'),path);
  assert(scene().includes('./'+path));
  assert.equal(scene().includes('future26'),!i);
  assert(scene().includes(i?'Poziom '+i+'/5':'Plac budowy'));
  assert.equal(fs.readFileSync('test-build281/'+path).toString('ascii',8,12),'WEBP');
 }
 click({factionPlot:'kitchen'});
}
click({factionPreviewStep:'clinic:-1'});assert(scene().includes('clinic-4.webp'));assert(html().includes('Premia w symulacji · +4 pancerza'));assert(!html().includes('data-base-build'));
click({factionPlot:'kitchen'});
click({reset:1});assert(scene().includes('kitchen-1.webp'));go('pan');assert(!html().includes('faction-base-scene'));click({fill26:'water'});assert.equal(inputs['base-amount'].value,2);assert.equal(inputs['base-kind'].value,'water');assert.equal(calls,3);
assert.equal(html().match(/class="faction-base-log"/g).length,10);go('build');go('next');assert.equal(html().match(/class="faction-base-log"/g).length,5);
go('members');assert(html().includes('Degraduj'));assert(html().includes('Poziom online 14'));go('manage');assert(html().includes('data-clan-leave="1" disabled'));
data.my_role='member';go('members');assert(!html().includes('data-clan-manage='));go('base');assert(!html().includes('data-base-build'));base.levels.kitchen=5;assert(html().includes('Maksymalny poziom'));
data.clan=null;assert(html().includes('data-clan-create'));ctx.window.ASHEN_CLOUD.getSession=()=>null;assert(html().includes('Połącz konto online'));
console.log('PASS: grid, panorama, simulation 0–5, selection, costs, safe prefill, history, member rights, offline.');
})().catch(e=>{console.error(e);process.exitCode=1});

const styles=fs.readFileSync('test-build281/css/factions-v26.css','utf8');
assert(styles.includes('v261/gate.webp'));
assert.match(styles,/\.board26 \.scene26\{[^}]*width:100%;max-width:none/);
assert.match(styles,/\.board26 \.scene26 \.art26 img\{width:100%;height:auto;max-width:none\}/);
assert(styles.includes('aspect-ratio:2/1'));
assert(styles.includes('max-width:440px'));assert(styles.includes('opacity:1;filter:grayscale'));
