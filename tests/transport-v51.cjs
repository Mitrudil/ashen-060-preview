const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('test-build281/js/game.js','utf8');
const range=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert(i>=0&&j>i);return src.slice(i,j)};
const ids=['foot','bike','motorbike','quad','buggy','car','van','truck','apc'];
let a={dex:10,per:10,int:10,end:10,str:10,cha:10};
let outcomes=[];
const ctx={state:{vehicle:'foot',ownedVehicles:ids.slice(),equip:{},name:'Test',level:19},attrs:()=>a,luckBreakdown:()=>({total:2,sources:[]}),clamp:(n,l,h)=>Math.max(l,Math.min(h,n)),maxHp:()=>200,statsOf:()=>null,instance:()=>null,setEngineEffects:()=>({effects:{}}),artifactSocketPassives:()=>({totals:{accuracy:0,dodge:0,armor:0}}),companionId:()=>null,companionStage:()=>-1,activeVehicleModule:()=>3,vehicleDef:()=>({id:ctx.state.vehicle,name:ctx.state.vehicle}),heroAttacks:()=>[{weapon:{name:'Test',min:10,max:10},hand:'right',power:1}],weaponStyle:()=> 'melee',weaponAccuracy:()=>20,weaponDamageRange:()=>({low:10,high:10}),weaponAttributeDamage:()=>0,window:{Ashen060PveBridge:{outcome:o=>{outcomes.push(o);return {outcome:'hit',critical:false}},impact:raw=>({damage:raw,normalDamage:raw}),initiativeOrder:()=>['hero','foe']}}};
vm.createContext(ctx);
vm.runInContext(range('const VEHICLE_SPECIALIZATIONS51=','function companionId(){')+range('function vehicleUnlockedStage(','function vehicleMigrateStages34(')+range('function heroDefense(options={})','// ASHEN 0.6 etap 18')+range('function fight(enemy,options={})','// ASHEN v0.1.61 — Starcia')+range('function explorationStats(','function explorationRarityWeights(')+range('function characterPveStats(','function attackCountText('),ctx);
const base=ctx.heroDefense(),e={name:'Enemy',hp:30,atk:[1,1],acc:3,dodge:0,armor:0};
const battle=opt=>{outcomes=[];return ctx.fight(e,{combat060:true,recordRounds:true,testRandom:()=>.5,...opt})};
const baseExplore=ctx.explorationStats().chance;
const values={bike:[10,20,30],motorbike:[4,7,10],quad:[2,3,4],buggy:[2,4,6],car:[2,3,5],van:[5,12,20],truck:[4,8,12],apc:[3,5,8]};
for(let stage=0;stage<3;stage++){
for(const id of ids){
 ctx.state.vehicle=id;ctx.state.vehicleUpgrades={[id]:stage};
 const before=JSON.stringify(ctx.state);
 const spec=ctx.vehicleSpecialization51();
 assert.equal(!!spec,id!=='foot');if(spec){assert.equal(spec.value,values[id][stage]);assert.equal(spec.stage,stage);}
 const defense=ctx.heroDefense({arena51:true});
 const result=battle({arena51:true});
 const summary=ctx.pveCombatSummary({arena51:true});
 assert.equal(result.heroMaxHp,defense.hp);
 assert.equal(result.battleProfile.hero.armor,summary.armor);
 assert.equal(result.battleProfile.hero.dodge,Math.round(summary.dodge));
 assert.equal(outcomes[0].attacker.acc,summary.accuracy);
 assert.equal(defense.hp,id==='apc'?200+2*values.apc[stage]:base.hp);
 assert.equal(defense.armor,base.armor+(id==='truck'?values.truck[stage]:0));
 assert.equal(defense.dodge,base.dodge+(id==='buggy'?values.buggy[stage]:0));
 assert.equal(summary.accuracy,20+(id==='car'?values.car[stage]:0));
 assert.equal(!!result.transport51,['buggy','car','truck','apc'].includes(id));
 const ordinary=battle({});
 assert.equal(ordinary.heroMaxHp,base.hp);assert.equal(outcomes[0].attacker.acc,20);assert(!ordinary.transport51);
 const expedition=battle({expedition:true,arena51:true});assert.equal(expedition.heroMaxHp,base.hp);assert.equal(expedition.battleProfile.hero.armor,base.armor+6);assert(!expedition.transport51);
 const x=ctx.explorationStats(true);
 assert.equal(x.chance,baseExplore+(id==='motorbike'?values.motorbike[stage]:0));
 assert.equal(x.luck,id==='quad'?2+values.quad[stage]:2);
 assert.equal(x.vehicle51,['bike','motorbike','quad','van'].includes(id)?id:null);
 if(x.vehicle51)assert.equal(x.vehicleStage511,stage);else assert.equal(x.vehicleStage511,undefined);
 assert.equal(ctx.explorationStats().luck,2);assert.equal(ctx.explorationStats().chance,baseExplore);
 assert.equal(JSON.stringify(ctx.state),before);
}
}
ctx.state.vehicle='motorbike';ctx.state.vehicleUpgrades={motorbike:2};a={...a,per:100,int:100,dex:100};assert.equal(ctx.explorationStats(true).chance,90);assert.equal(ctx.explorationStats().chance,80);
ctx.state.ownedVehicles=['foot'];assert.equal(ctx.vehicleSpecialization51(),null);assert.equal(ctx.vehicleSpecialization51('motorbike',true).value,4);assert.equal(ctx.explorationStats(true).chance,80);
ctx.state.vehicle='apc';assert.equal(battle({arena51:true}).heroMaxHp,200);
assert.equal(ctx.vehicleMissionSpec51({exploration:{vehicle51:'bike'}}),null);
console.log('PASS V51.1: 8 specializations / 3 stages, ownership, combat engine / preview parity, scope isolation, exploration cap and no state mutation.');
