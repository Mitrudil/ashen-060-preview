const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const game=fs.readFileSync('test-build281/js/game.js','utf8');
const range=(a,b)=>{const i=game.indexOf(a),j=game.indexOf(b,i);assert(i>=0&&j>i,a);return game.slice(i,j)};
const inv=[{id:'gun',uid:'a',rarity:1,upgrade:0},{id:'armor',uid:'b',rarity:0,upgrade:5},{id:'armor',uid:'c',rarity:2,upgrade:2},{id:'gun',uid:'d',rarity:0,upgrade:0},{id:'baton',uid:'old',rarity:1,upgrade:0}];
const state={inventory:structuredClone(inv),equip:{right:'a',outer:'b'},rooms:{workshop:1},credits:100000,cores:100,scrap:10000,materials:{czesci:10000,tkanina:10000,skora:10000,tworzywo:10000,elektronika:10000},workshopTestGranted:true};
let writes=0,confirmations=0,saveFails=false,locked=false,confirmHook=()=>true;
const def=x=>x?.id==='gun'?{slot:'hand1'}:x?.id==='armor'?{slot:'outer'}:undefined;
const statsOf=x=>{const d=def(x);return d?{...d,name:x.id,upgrade:x.upgrade,min:10+x.upgrade,max:20+x.upgrade,armor:2+x.upgrade}:null};
const ctx={state,document:{addEventListener(){},querySelector(){return null}},window:{Ashen060Quality:{NEW:['Zwykły','Rzadki','Epicki'],describe:x=>({label:['Zwykły','Rzadki','Epicki'][x.rarity]})}},def,statsOf,instance:uid=>ctx.state.inventory.find(x=>x.uid===uid),weaponSlot:x=>x==='hand1',slotName:x=>x,rarity:()=>({color:'#ddd'}),itemIcon:()=>'<i></i>',ashenV74RichItemName:x=>x.id,ashenV74LuckTag:()=>'',escape:x=>String(x),materialFamily:d=>d.slot==='hand1'?'gun':'cloth',materialLabels:{scrap:'Złom',czesci:'Części',tkanina:'Tkanina',skora:'Skóra'},getStock:k=>k==='scrap'?ctx.state.scrap:ctx.state.materials[k],workshopUid:null,message:'',zone255EquipmentLocked:()=>locked,confirm:()=>{confirmations++;return confirmHook()},render:()=>{},save:()=>{if(saveFails)return false;writes++;return true}};
vm.createContext(ctx);
vm.runInContext(range('function roomLevel(id)','\nif(!state.rooms')+range('const WORKSHOP_COST=','function grantWorkshopTest()')+'\nglobalThis.api={workshop,workshopDiscount29,workshopAvailable29,workshopMatches29,workshopCanUpgrade29,upgradeRecipe,workshopPlan29,workshopPlanCost29,workshopStation29,applyUpgrade,filter:f=>{workshopFilter={query:"",category:"all",rarity:"all",upgrade:"all",equipped:"all",...f}}};',ctx);
const a=ctx.api;
for(let level=1;level<=5;level++){
 ctx.state.rooms.workshop=level;
 assert.equal(a.workshopDiscount29(),[2,5,10,15,20][level-1]);
 for(let up=0;up<=5;up++){const inst={...inv[0],upgrade:up};assert.equal(a.workshopCanUpgrade29(inst),up<level);if(up<5)assert.equal(a.upgradeRecipe(inst).level,up+1);else assert.equal(a.upgradeRecipe(inst),null);}
 assert(a.workshop().includes('workshop-level'+level+'.webp'));
}
ctx.state.rooms.workshop=1;assert.equal(a.workshopAvailable29()[0].uid,'a');assert.equal(a.workshopAvailable29().length,4);
a.filter({equipped:'equipped',upgrade:'not-max'});assert.deepEqual(a.workshopAvailable29().filter(a.workshopMatches29).map(x=>x.uid).join(','),'a');
a.filter({query:'armor'});let html=a.workshop();assert(html.includes('2 pasujących / 4'));assert.equal(ctx.workshopUid,'b');
a.filter({query:'not found'});html=a.workshop();assert(html.includes('0 pasujących / 4'));assert.equal(ctx.workshopUid,null);assert(!html.includes('data-workshop-upgrade='));
a.filter({});ctx.state.rooms.workshop=1;
assert(a.workshopStation29(ctx.state.inventory[2]).includes('Rozbuduj Warsztat do poziomu 3/5'));
const old=JSON.stringify(ctx.state);a.applyUpgrade('c');a.applyUpgrade('b');a.applyUpgrade('old');assert.equal(JSON.stringify(ctx.state),old);assert.equal(writes,0);assert.equal(confirmations,0);
locked=true;a.applyUpgrade('a');assert.equal(writes,0);locked=false;
confirmHook=()=>false;a.applyUpgrade('a');assert.equal(writes,0);
confirmHook=()=>true;const recipe=a.upgradeRecipe(ctx.state.inventory[0]);a.applyUpgrade('a');assert.equal(ctx.state.inventory[0].upgrade,1);assert.equal(ctx.state.credits,100000-recipe.credits);assert.equal(ctx.state.scrap,10000-recipe.materials.scrap);assert.equal(writes,1);
a.applyUpgrade('a');assert.equal(writes,1);
ctx.state.rooms.workshop=3;const beforePlan=JSON.stringify(ctx.state);const plan=a.workshopPlan29(ctx.state.inventory[0],5);
const parts=[1,2,3,4].map(upgrade=>a.upgradeRecipe({...ctx.state.inventory[0],upgrade}));assert.equal(plan.credits,parts.reduce((s,p)=>s+p.credits,0));assert.equal(plan.cores,6);for(const k of Object.keys(plan.materials))assert.equal(plan.materials[k],parts.reduce((s,p)=>s+(p.materials[k]||0),0));assert.equal(JSON.stringify(ctx.state),beforePlan);
assert(a.workshopStation29(ctx.state.inventory[0]).includes('Szacunek używa obecnej zniżki'));assert(!a.workshopStation29(ctx.state.inventory[1]).includes('data-workshop-upgrade='));
confirmHook=()=>{ctx.state.rooms.workshop=1;return true};a.applyUpgrade('a');assert.equal(writes,1);assert.equal(ctx.state.inventory[0].upgrade,1);
assert.deepEqual(ctx.state.inventory[1],inv[1]);assert.deepEqual(ctx.state.inventory[2],inv[2]);assert.equal(ctx.state.equip.outer,'b');
assert(game.includes("if(workshopScroll29!=null)"));assert(game.includes("if(page==='workshop'){workshopApplyFilters();}"));
// V29.1 — cel używa pełnego silnika statystyk; nie symuluje zakupu.
const frozen=JSON.stringify(ctx.state);ctx.state.rooms.workshop=5;
const armor=ctx.state.inventory[2],gun=ctx.state.inventory[0];
const armorHtml=a.workshopPlanCost29(armor,5);
assert(armorHtml.includes('Statystyki po ulepszeniu do +5'));
assert(armorHtml.includes('Pancerz'));assert(armorHtml.includes('4 <span class="workshop-stat-arrow">→</span> <em>7</em>'));
const gunHtml=a.workshopPlanCost29(gun,4);
assert(gunHtml.includes('Obrażenia minimalne'));assert(gunHtml.includes('Obrażenia maksymalne'));
assert(gunHtml.includes('11 <span class="workshop-stat-arrow">→</span> <em>14</em>'));
assert(gunHtml.includes('21 <span class="workshop-stat-arrow">→</span> <em>24</em>'));
assert(!gunHtml.includes('Pancerz'));
assert.equal(a.workshopPlanCost29(gun,1),'');assert.equal(a.workshopPlanCost29(gun,6),'');
ctx.state.rooms.workshop=1;assert.equal(a.workshopPlanCost29(gun,5),'');
assert.equal(JSON.stringify(ctx.state),frozen);assert.equal(writes,1);
const css=fs.readFileSync('test-build281/css/workshop-v29.css','utf8');
assert(css.includes('.work-item.selected'));assert(css.includes('border-color:#c9a16a'));assert(css.includes('font-size:19px;font-weight:800'));
console.log('PASS V29.1: five limits/discounts, legacy gear, no costs on rejection, plan, filters, visible selection, stale confirmation, lock.');

// V30: serial transaction matches step-by-step costs; cancellation, lock, insufficient funds, stale conditions and max level.
ctx.state.rooms.workshop=5;a.filter({});confirmHook=()=>true;
const serial=ctx.state.inventory.find(x=>x.uid==='d');const cost=a.workshopPlan29(serial,5),before=structuredClone(ctx.state),priorWrites=writes;
assert(a.workshopStation29(serial).includes('data-workshop-target="5"'));
assert(a.workshopStation29(serial).includes('po zniżce 20%'));
assert(a.workshopStation29(serial).includes('w30-old-cost'));
ctx.state.credits=0;a.filter({afford:'yes'});assert.equal(a.workshopAvailable29().filter(a.workshopMatches29).length,0);a.applyUpgrade('d',5);assert.equal(serial.upgrade,0);
ctx.state.credits=before.credits;assert(a.workshopMatches29(serial));a.filter({});locked=true;a.applyUpgrade('d',5);locked=false;assert.equal(serial.upgrade,0);
confirmHook=()=>false;a.applyUpgrade('d',5);assert.equal(serial.upgrade,0);
confirmHook=()=>{ctx.state.rooms.workshop=4;return true};a.applyUpgrade('d',5);assert.equal(serial.upgrade,0);ctx.state.rooms.workshop=5;
confirmHook=()=>true;a.applyUpgrade('d',6);assert.equal(serial.upgrade,0);assert.equal(writes,priorWrites);
a.applyUpgrade('d',5);assert.equal(serial.upgrade,5);assert.equal(writes,priorWrites+1);assert.equal(ctx.state.credits,before.credits-cost.credits);assert.equal(ctx.state.cores,before.cores-cost.cores);assert.equal(ctx.state.scrap,before.scrap-cost.materials.scrap);
for(const [k,v] of Object.entries(cost.materials))if(k!=='scrap')assert.equal(ctx.state.materials[k],before.materials[k]-v);
a.applyUpgrade('d',5);assert.equal(writes,priorWrites+1);
console.log('PASS V30: serial purchase and full cost, rejection, stale price, discount and affordability.');

const testRollback=ctx.state.inventory.find(x=>x.uid==='c');const rollbackSnapshot=JSON.stringify(ctx.state);saveFails=true;a.applyUpgrade('c',5);saveFails=false;assert.equal(JSON.stringify(ctx.state),rollbackSnapshot);assert.match(ctx.message,/Koszty cofnięte/);
