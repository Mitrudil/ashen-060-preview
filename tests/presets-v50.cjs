const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const game=fs.readFileSync('test-build281/js/game.js','utf8');
const range=(a,b)=>{const i=game.indexOf(a),j=game.indexOf(b,i);assert(i>=0&&j>i);return game.slice(i,j)};
const slotLabels={right:'Broń',left:'Lewa',head:'Głowa'},emptyEquipment=()=>({right:null,left:null,head:null});
const state={rooms:{sanctuary:3,garage:3},equip:{...emptyEquipment(),right:'a'},companion:'fox',vehicle:'bike',ownedCompanions:['fox','wolf'],ownedVehicles:['bike','quad'],companionExperience:{fox:{level:5,xp:23}},vehicleStages:{bike:2},credits:12,inventory:[{uid:'a',slot:'hand1'},{uid:'b',slot:'hand1'},{uid:'c',slot:'hand2'}],equipmentPresets:[{name:'Stary',equip:{right:'b'}}]};
let saved=true,throws=false,blocked=false,accepted=true,input='Nowy',calcFail=false,saves=0,pending=false;
const ctx={state,roomLevel:id=>state.rooms[id]||1,slotLabels,emptyEquipment,COMPANIONS:{fox:{name:'Lis'},wolf:{name:'Wilk'}},VEHICLES:[{id:'foot',name:'Pieszo'},{id:'bike',name:'Rower'},{id:'quad',name:'Quad'}],companionId:()=>state.companion,vehicleDef:()=>({id:state.vehicle}),isCompanionOwned:id=>state.ownedCompanions.includes(id),vehicleOwned34:id=>id==='foot'||state.ownedVehicles.includes(id),companionArt:id=>'<img alt="'+id+'">',vehicleArt:id=>'<img alt="'+id+'">',vehicleStage:()=>2,zone254RequireUnlocked:()=>{if(blocked)throw Error('locked')},zone255EquipmentLocked:()=>blocked,save:()=>{saves++;if(throws)throw Error('save');return saved},pveCombatSummary:()=>{if(calcFail)throw Error('calc')},prompt:()=>input,confirm:()=>accepted,render:()=>{},message:'',document:{querySelector:()=>null},instance:uid=>state.inventory.find(x=>x.uid===uid),def:x=>x,itemEquipSlots:x=>x.slot==='hand2'?['right']:['right','left'],armoryPending42:()=>pending,escape:s=>String(s).replace(/</g,'&lt;'),statsOf:x=>({name:x.uid}),itemIcon:()=>'',ashenV74RichItemName:x=>x.uid};
vm.createContext(ctx);
vm.runInContext(range('const EQUIPMENT_PRESET_COUNT=10;','function inventoryShowSelected()')+'\nglobalThis.api={save:equipmentPresetSave,load:equipmentPresetLoad,rename:equipmentPresetRename,clear:equipmentPresetClear,worn:equipmentPresetCurrentlyWorn,panel:equipmentPresetPanel,support:equipmentPresetSupport50}',ctx);
const api=ctx.api,plain=x=>JSON.parse(JSON.stringify(x));
api.save(1);const newPreset=plain(state.equipmentPresets[1]);assert.deepEqual(newPreset,{name:'Nowy',equip:{right:'a',left:null,head:null},companion:'fox',vehicle:'bike'});
assert(api.worn(newPreset));state.companion='wolf';state.vehicle='quad';assert(!api.worn(newPreset));api.load(1);assert.equal(state.companion,'fox');assert.equal(state.vehicle,'bike');assert(api.worn(newPreset));
state.companion='wolf';state.vehicle='quad';api.load(0);assert.equal(state.companion,'wolf');assert.equal(state.vehicle,'quad');assert.equal(state.equip.right,'b');assert(!Object.hasOwn(state.equipmentPresets[0],'vehicle'));assert(api.panel().includes('Bez zmiany'));
state.companion=null;state.vehicle='foot';state.equip=emptyEquipment();api.save(2);assert(api.worn(state.equipmentPresets[2]));state.companion='fox';state.vehicle='bike';api.load(2);assert.equal(state.companion,null);assert.equal(state.vehicle,'foot');assert(api.panel().includes('Brak towarzysza'));
assert.equal(state.credits,12);assert.equal(state.companionExperience.fox.xp,23);assert.equal(state.vehicleStages.bike,2);
for(const invalid of [{...newPreset,companion:'missing'},{...newPreset,vehicle:'missing'},{...newPreset,companion:undefined},{...newPreset,equip:{right:'missing'}},{...newPreset,equip:{right:'a',left:'a'}},{...newPreset,equip:{right:'c',left:'a'}}]){state.equipmentPresets[3]=invalid;const before=plain(state),n=saves;assert.throws(()=>api.load(3));assert.deepEqual(plain(state),before);assert.equal(saves,n)}
state.equipmentPresets[3]=newPreset;pending=true;assert.throws(()=>api.load(3));pending=false;
state.ownedCompanions=['wolf'];assert(api.support(newPreset).error);assert.throws(()=>api.load(1));state.ownedCompanions=['fox','wolf'];state.ownedVehicles=['quad'];assert.throws(()=>api.load(1));state.ownedVehicles=['bike','quad'];
for(const name of ['save','rename','clear','load']){for(const mode of ['false','throw']){saved=mode!=='false';throws=mode==='throw';input='Zmiana';const before=plain(state);assert.throws(()=>api[name](1));assert.deepEqual(plain(state),before);}}
saved=true;throws=false;calcFail=true;let before=plain(state);assert.throws(()=>api.load(1));assert.deepEqual(plain(state),before);calcFail=false;
blocked=true;assert.throws(()=>api.load(1));assert.throws(()=>api.save(1));blocked=false;state.mission={};assert.throws(()=>api.load(1));assert.throws(()=>api.save(1));delete state.mission;
accepted=false;before=plain(state);api.save(1);api.clear(1);assert.deepEqual(plain(state),before);accepted=true;
assert.throws(()=>api.load(10));assert.throws(()=>api.save(-1));
console.log('PASS V50: explicit companion/vehicle, legacy, null/foot, active match, ownership & item validation, locks, save failures and rollback, no cost/progression changes.');

// V50.1: actual room levels (not paid maximum or preview) independently gate both features.
state.roomUnlocked={sanctuary:5,garage:5};
state.equipmentPresets[1]=newPreset;
for(const petLv of [1,2,3,4,5])for(const vehicleLv of [1,2,3,4,5]){
 state.rooms={sanctuary:petLv,garage:vehicleLv};
 state.companion='wolf';state.vehicle='quad';state.equip={...emptyEquipment(),right:'b'};
 const config=api.support(newPreset);
 assert.equal(config.hasCompanion,petLv>=3);assert.equal(config.hasVehicle,vehicleLv>=3);
 assert.equal(config.companion,petLv>=3?'fox':'wolf');assert.equal(config.vehicle,vehicleLv>=3?'bike':'quad');
 api.load(1);
 assert.equal(state.equip.right,'a');assert.equal(state.companion,petLv>=3?'fox':'wolf');assert.equal(state.vehicle,vehicleLv>=3?'bike':'quad');
 assert(api.worn(newPreset));if(petLv>=3){state.companion='wolf';assert(!api.worn(newPreset));state.companion='fox'}
 if(vehicleLv>=3){state.vehicle='quad';assert(!api.worn(newPreset));state.vehicle='bike'}
 state.equipmentPresets[4]=null;api.save(4);
 assert.equal(Object.hasOwn(state.equipmentPresets[4],'companion'),petLv>=3);
 assert.equal(Object.hasOwn(state.equipmentPresets[4],'vehicle'),vehicleLv>=3);
 assert.deepEqual(plain(state.equipmentPresets[1]),newPreset);
}
state.rooms={sanctuary:2,garage:2};state.companion='wolf';state.vehicle='quad';
assert(api.panel().includes('p501-locked'));assert(api.panel().includes('Zapisany wybór zachowany, nieaktywny'));
api.save(1);assert.equal(state.equipmentPresets[1].companion,'fox');assert.equal(state.equipmentPresets[1].vehicle,'bike');
state.equipmentPresets[5]={...newPreset,companion:'missing',vehicle:'missing'};
api.load(5);assert.equal(state.companion,'wolf');assert.equal(state.vehicle,'quad');
state.rooms.sanctuary=3;assert.throws(()=>api.load(5));state.rooms.sanctuary=2;state.rooms.garage=3;assert.throws(()=>api.load(5));
// Actual room progression enables stored support without modifying the saved preset.
state.rooms.sanctuary=3;api.load(1);assert.equal(state.companion,'fox');assert.equal(state.vehicle,'bike');
console.log('PASS V50.1: all 25 level combinations, partial save/load, pre-existing locked choices retained, validation deferred until room unlock, actual levels not paid maxima.');
