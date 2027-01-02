const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const game=fs.readFileSync('test-build281/js/game.js','utf8');
const range=(a,b)=>{const i=game.indexOf(a),j=game.indexOf(b,i);assert(i>=0&&j>i);return game.slice(i,j)};
const prefixDefs=['p','q','r','s','t','bad'].map(id=>({id,name:id})),suffixDefs=['x','y','z'].map(id=>({id,name:id}));
const a={uid:'a',id:'coat',rarity:2,prefix:'p',suffix:'x',upgrade:5,sockets:[{artifact:'a1'}]};
const base={created:true,level:60,credits:100000,scrap:100000,schematics:100,materials:{czesci:10000,elektronika:10000},bunkerII:{power:5},inventory:[a],equip:{head:null}};
let saved=true,accepted=true,locked=false,confirmText='';
const ctx={state:structuredClone(base),page:'bunker',roomLevel:()=>3,save:()=>saved,confirm:x=>{confirmText=x;return accepted},render:()=>{},message:'',zone255EquipmentLocked:()=>locked,instance:uid=>ctx.state.inventory.find(x=>x.uid===uid),def:x=>x&&{id:x.id,slot:'coat',name:x.id},statsOf:x=>({name:x.id}),ashenV74RichItemName:x=>x.id,itemIcon:x=>'<div class="iconbox">'+x.id+'</div>',ashenV71QualityIndex:x=>x.rarity,COMMON_EXPEDITION_DROPS:[{id:'coat'}],prefixDefs,suffixDefs,suitable:m=>m.id!=='bad',escape:String,slotName:x=>x==='coat'?'Pancerz':x,modifierText:m=>m.name};
vm.createContext(ctx);
vm.runInContext(range('const BUNKER_ROOMS=','\nconst BACKUP_KEY')+'\nglobalThis.api={floor:n=>{activeBunkerFloor=n},status:bunkerIIStatus37,valid:validBunkerII38,mark:validArmoryMark42,build:armoryBuild42,cost:armoryCost42,start:armoryStart42,choose:armoryChoose42,can:armoryCanStart42,options:armoryOptions42,select:bunkerUpcomingSelect282,view:bunkerUpcomingOverview,filters:f=>{armoryUiSync42();armoryFilters423={...armoryDefaultFilters423(),...f};armoryPage42=0;armorySelected42=null;},catalog:armoryItems423,matches:armoryMatches423,list:armoryView423}',ctx);
const api=ctx.api,plain=x=>JSON.parse(JSON.stringify(x));api.floor(2);api.select('armory');
assert(api.view().includes('data-armory-build42="1"'));assert(!api.start('a','prefix'));accepted=false;assert(!api.build(1));assert.deepEqual(plain(ctx.state),base);accepted=true;saved=false;assert(!api.build(1));assert.deepEqual(plain(ctx.state),base);saved=true;
assert(api.build(1));assert.equal(api.status().used,1);assert(!api.start('a','suffix'));assert(api.can(ctx.state.inventory[0],'prefix'));
assert(api.view().includes('Założone'));assert(!api.view().includes('data-armory-start42'));api.filters({scope:'all'});assert(api.view().includes('b421-select'));assert(api.view().includes('class="iconbox"'));assert(api.view().includes('Stanowisko adaptacji'));assert(api.view().includes('data-armory-start42="prefix"'));assert(api.build(2));assert(api.build(3));assert(api.build(4));assert(api.build(5));assert(!api.build(6));assert.equal(api.status().used,5);assert(!api.valid({power:0,armory:{level:1}}));
assert.equal(Object.fromEntries(api.cost(a,5)).credits,1440);assert.equal(Object.fromEntries(api.cost(a,5)).schematics,3);
const item=ctx.state.inventory[0];item.locked=true;assert(!api.can(item,'prefix'));item.locked=false;ctx.state.equip.head=item.uid;assert(!api.can(item,'prefix'));ctx.state.equip.head=null;locked=true;assert(!api.can(item,'prefix'));locked=false;item.id='unique';assert(!api.can(item,'prefix'));item.id='coat';item.prefix=null;assert(!api.can(item,'prefix'));item.prefix='p';
let nulls=0;
for(let i=0;i<200;i++){const x={...a,uid:'u'+i};const o=plain(api.options(x,'prefix',5));assert.equal(new Set(o).size,o.length);assert(!o.includes('p'));assert(!o.includes('bad'));assert.equal(o[0],api.options(x,'prefix',1)[0]);if(o.includes(null)){nulls++;item.uid=x.uid;}}
assert(nulls>0&&nulls<200);
const before=plain(ctx.state);saved=false;assert(!api.start(item.uid,'prefix'));assert.deepEqual(plain(ctx.state),before);saved=true;
assert(api.start(item.uid,'prefix'));assert(confirmText.includes('20%'));assert(item.locked);assert(api.mark(item));assert(!api.start(item.uid,'suffix'));assert(api.view().includes('Brak prefiksu'));
const pending=plain(ctx.state);ctx.state=plain(ctx.state);assert.deepEqual(plain(ctx.state.inventory[0].armory42),pending.inventory[0].armory42);
assert(!api.mark({...ctx.state.inventory[0],armory42:{...ctx.state.inventory[0].armory42,options:['bad']}}));
const idx=ctx.state.inventory[0].armory42.options.indexOf(null);assert(idx>=0);saved=false;assert(!api.choose(idx));assert.deepEqual(plain(ctx.state),pending);saved=true;assert(api.choose(idx));const x=ctx.state.inventory[0];assert.equal(x.prefix,null);assert.equal(x.suffix,'x');assert.equal(x.upgrade,5);assert.deepEqual(plain(x.sockets),a.sockets);assert.equal(x.rarity,a.rarity);assert.equal(x.armory42,true);assert(!x.locked);assert(!api.start(x.uid,'suffix'));assert(!api.choose(0));
ctx.state.inventory.push({...a,uid:'keep'});assert(api.start('keep','suffix'));assert(api.choose(-1));assert.equal(ctx.state.inventory[1].suffix,'x');assert.equal(ctx.state.inventory[1].armory42,true);assert(!api.start('keep','prefix'));
console.log('PASS V42: build, power, eligibility, costs, deterministic legal unique choices, missing affix, saved pending, rollback, one attempt, keep old, preserved item.');
if(process.env.FIXTURE){
 ctx.state=structuredClone(base);
 ctx.state.bunkerII={power:1,armory:{level:1}};
 ctx.state.inventory=Array.from({length:10},(_,i)=>({...a,uid:'item-'+i}));
 const names=['Rzadkie pancerne spodnie z kevlaru','Rzadkie spostrzegawcze gogle obserwacyjne','Rzadkie elastyczne karwasze formacji Zero Ocalonego','Rzadki stabilny młot kowalski','Rzadkie wzmocnione spodnie izolacyjne','Rzadka pancerna koszulka ochronna Zwiadowcy'];
 ctx.ashenV74RichItemName=x=>'<span class="ashen-v74-name" style="--ashen-v74-quality:#70afe6"><span class="ashen-v74-quality">'+names[Number(x.uid.split('-')[1])%6]+'</span></span>';
 ctx.itemIcon=x=>'<div class="iconbox ashen-rarity-1" style="display:grid;place-items:center">◆</div>';
 ctx.modifierText=()=>'+4 pancerza';
 api.select('armory');api.filters({scope:'all'});
 const html=api.view();const part=html.slice(html.indexOf('<section class="b42-armory">'),html.indexOf('</section>',html.indexOf('<section class="b42-armory">'))+10);
 assert(part.includes('b421-station'));
 fs.writeFileSync('test-build281/fixture-armory-v421.html','<!doctype html><meta charset="utf-8">'+['style','panel-texture-preview','bunker-v28','bunker-v37','bunker-v41'].map(x=>'<link rel="stylesheet" href="css/'+x+'.css">').join('')+'<div class="ashen-premium-shell"><main class="main b28-screen" style="max-width:1220px;margin:12px auto">'+part+'</main></div>');
}

// V42.2: actual shelter container applied two blanket border-image rules to
// item buttons; both must exempt them, while the action buttons retain the skin.
const shelterCss=fs.readFileSync('test-build281/css/bunker-v28.css','utf8');
const armoryCss=fs.readFileSync('test-build281/css/bunker-v41.css','utf8');
const blanket=shelterCss.split('\n').filter(l=>l.startsWith('.ashen-premium-shell :is(.b28-screen,.b28-security) button')&&!l.includes(':disabled'));
assert.equal(blanket.length,2);
assert(blanket.every(x=>x.includes(':not(.b42-armory :is(.item-view-icon,.item-view-name,.b421-select))')));
assert(armoryCss.includes('border-image:none!important;border-image-source:none!important'));
assert(armoryCss.includes('.b28-screen .b42-armory :is(.b421-item,.b421-selected) button:is(.item-view-icon,.item-view-name,.b421-select)'));
console.log('PASS V42.2: armory item controls excluded from both shelter border-image rules.');

// V42.3: default equipped list, compound filters, and large inventory.
ctx.state=structuredClone(base);
ctx.state.bunkerII={power:5,armory:{level:2}};
ctx.state.inventory=Array.from({length:500},(_,i)=>({...a,uid:'large-'+i,rarity:i%5,prefix:i%2?'p':'q',suffix:i%3?'x':'y',locked:i===1,armory42:i===2?true:undefined}));
ctx.state.equip={head:'large-0',right:'large-1'};
ctx.statsOf=x=>({name:x.uid==='large-499'?'Rzadki Płaszcz terenowy':'Pancerz '+x.uid});
api.filters({});
let view=api.list(2);
assert.equal(view.count,'2 / 499 kwalifikujących się');
assert(view.list.includes('large-0')&&view.list.includes('large-1')&&!view.list.includes('large-2'));
assert(view.station.includes('zdejmij przed adaptacją'));
assert(/data-armory-start42="prefix" disabled/.test(view.station));
const beforeFilter=plain(ctx.state);
api.filters({scope:'all',query:'plaszcz terenowy',type:'coat',prefix:'p',suffix:'x',quality:'4'});
view=api.list(2);assert.equal(view.count,'1 / 499 kwalifikujących się');assert(view.list.includes('large-499'));
assert.deepEqual(plain(ctx.state),beforeFilter);
api.filters({scope:'available'});
view=api.list(2);assert.equal(view.count,'497 / 499 kwalifikujących się');assert(!view.list.includes('large-0'));assert(!view.list.includes('large-1'));assert(!view.list.includes('large-2'));
api.filters({scope:'all',query:'nieistniejący'});
view=api.list(2);assert.equal(view.count,'0 / 499 kwalifikujących się');assert(view.station.includes('Wybierz przedmiot z listy.'));
ctx.state.inventory[4].prefix=null;
api.filters({scope:'all',prefix:'none'});
assert.equal(api.list(2).count,'1 / 499 kwalifikujących się');
assert(game.includes("armoryFilters423.query=e.target.value;armoryPage42=0;armorySelected42=null;armoryRefresh423()"));
console.log('PASS V42.3: 500 items, equipped default, blocked adaptations, combined normalized search, scopes, empty results, no state writes.');

// V42.4: hide permanently ineligible items and ones needing a higher armory level.
ctx.state=structuredClone(base);
ctx.state.bunkerII={power:5,armory:{level:1}};
ctx.state.inventory=[
 {...a,uid:'ready',locked:false},
 {...a,uid:'worn',locked:false},
 {...a,uid:'protected',locked:true},
 {...a,uid:'used',armory42:true},
 {...a,uid:'plain',prefix:null,suffix:null},
 {...a,uid:'suffix-only',prefix:null,suffix:'x'},
 {...a,uid:'unique',id:'unique'},
 {...a,uid:'duplicate'},
 {...a,uid:'duplicate'}
];
ctx.state.equip={head:'worn',extra:'plain',right:'used'};
api.filters({});
assert.equal(api.list(1).count,'1 / 3 kwalifikujących się');
assert(api.list(1).list.includes('worn'));assert(!api.list(1).list.includes('plain'));assert(!api.list(1).list.includes('used'));
api.filters({scope:'all'});
let scoped=api.list(1);
assert.equal(scoped.count,'3 / 3 kwalifikujących się');
assert(scoped.list.includes('ready')&&scoped.list.includes('protected')&&scoped.list.includes('worn'));
for(const id of ['plain','used','suffix-only','unique','duplicate'])assert(!scoped.list.includes('data-armory-select42="'+id+'"'));
assert(!api.can(ctx.state.inventory[1],'prefix'));assert(!api.can(ctx.state.inventory[2],'prefix'));
api.filters({scope:'available'});
assert.equal(api.list(1).count,'1 / 3 kwalifikujących się');
ctx.state.bunkerII.armory.level=2;
api.filters({scope:'all'});
scoped=api.list(2);
assert.equal(scoped.count,'4 / 4 kwalifikujących się');assert(scoped.list.includes('suffix-only'));
console.log('PASS V42.4: eligible catalog only, higher level gating, used/unique/plain/duplicate excluded, worn/protected remain previewable.');
