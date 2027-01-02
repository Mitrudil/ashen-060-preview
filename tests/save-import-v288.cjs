const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const game=fs.readFileSync('test-build281/js/game.js','utf8');
const range=(a,b)=>{const i=game.indexOf(a),j=game.indexOf(b,i);assert(i>=0&&j>i);return game.slice(i,j)};
let backups=0,activations=0,stored=null;
const ctx={window:{},attrNames:{str:'Siła'},item:id=>id==='knife'?{id}:undefined,retired215:new Map([['old-art','Old']]),KEY:'test',state:{name:'Test',level:19,scrap:80},backupCurrentAndReplace:data=>{backups++;stored=JSON.stringify(data)},activateImportedSave:()=>{activations++},localStorage:{getItem:()=>stored}};
vm.createContext(ctx);
vm.runInContext(range('const HYDRO_DAY38=','function bunkerHydroLevel38()')+range('const legacyImportOnlyIds288=','function backupCurrentAndReplace(')+range('window.ASHEN_APPLY_CLOUD_SAVE=function(raw){','async function importSaveFile(')+'\nglobalThis.validate=validImport;',ctx);
const raw={version:1,name:'Test',created:true,level:19,attrs:{str:5},inventory:[...Array.from({length:163},(_,i)=>({id:'knife',uid:'i'+i,rarity:0})),{id:'baton',uid:'old1',rarity:2,upgrade:0},{id:'baton',uid:'old2',rarity:3,upgrade:0,locked:true}],equip:{},reports:[],scrap:80,materials:{food:19779,water:19855}};
const unchanged=structuredClone(raw);
assert.equal(ctx.validate(raw),raw);
assert.deepEqual(raw,unchanged);
assert.equal(ctx.validate({...raw,inventory:['baton','knife','old-art']}).inventory.length,3);
const badCases=[{...raw.inventory[0],id:'genuinely-unknown'},{...raw.inventory[0],uid:'old1'},{...raw.inventory[0],rarity:9},{...raw.inventory[0],upgrade:6},{...raw.inventory[0],uid:123}];
for(const bad of badCases){
 const invalid={...raw,inventory:[...raw.inventory.slice(1),bad]};
 assert.throws(()=>ctx.window.ASHEN_APPLY_CLOUD_SAVE(invalid));
 assert.equal(backups,0);assert.equal(activations,0);
}
assert.throws(()=>ctx.validate({...raw,inventory:['unknown']}));
for(let power=0;power<=5;power++)assert.equal(ctx.validate({...raw,bunkerII:{power}}).bunkerII.power,power);
for(const bunkerII of [null,[],{}, {power:6},{power:-1},{power:1.5},{power:'1'},{power:1,command:5}])assert.throws(()=>ctx.validate({...raw,bunkerII}));
const hydro={power:1,hydroponics:{level:1,at:1800000000000,buffer:{food:123,water:0,medical:0}}};
assert.deepEqual(ctx.validate({...raw,bunkerII:hydro}).bunkerII,hydro);
for(const bad of [{...hydro,power:0},{...hydro,hydroponics:{...hydro.hydroponics,at:-1}},{...hydro,hydroponics:{...hydro.hydroponics,buffer:{food:1e12,water:0,medical:0}}}])assert.throws(()=>ctx.validate({...raw,bunkerII:bad}));
ctx.window.ASHEN_APPLY_CLOUD_SAVE(raw);
assert.equal(backups,1);assert.equal(activations,1);
assert.deepEqual(JSON.parse(stored),unchanged);
assert.equal(ctx.item('baton'),undefined);
console.log('PASS save-import-v288 — legacy import, strict validation, backup ordering');

const op={...raw,bunkerII:{power:1,command:{level:1}},mission:{id:'ruins',started:1000,ends:4000,durationMs:3000,operation47:{group:'weapon',tier:1}}};
assert.equal(ctx.validate(op),op);
assert.throws(()=>ctx.validate({...op,mission:{...op.mission,operation47:{group:'weapon',tier:2}}}));
assert.throws(()=>ctx.validate({...op,mission:{...op.mission,operation47:{group:'bad',tier:1}}}));
assert.throws(()=>ctx.validate({...op,mission:{...op.mission,ends:4001}}));
