const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const game=fs.readFileSync('test-build281/js/game.js','utf8');
const range=(a,b)=>{const i=game.indexOf(a);assert(i>=0,a);const j=game.indexOf(b,i);assert(j>i,b);return game.slice(i,j)};
const state={name:'Test <postaci>',created:true,rooms:{bedroom:5,storage:4,workshop:3,sanctuary:2,garage:1,infirmary:5},roomUnlocked:{bedroom:5,storage:4,workshop:3,sanctuary:2,garage:1,infirmary:5},level:19,credits:9999,scrap:9999,materials:{tkanina:999,skora:999,czesci:999,tworzywo:999,elektronika:999}};
let saved=0,rendered=0;
const ctx={state:structuredClone(state),page:'bunker',APP_VERSION:'test',save:()=>{saved++},render:()=>{rendered++},getStock:k=>ctx.state.materials[k]||0,confirm:()=>{throw Error('unexpected purchase confirmation')},section:(title,body)=>'<h2>'+title+'</h2>'+body,escape:s=>s.replaceAll('<','&lt;').replaceAll('>','&gt;'),devActiveId:()=> 'main',devProfileList:()=>[{id:'main',label:'Główna postać'}],devProfileCard:()=>'<article>Slot</article>',devPendingResetId:null};
vm.createContext(ctx);
vm.runInContext(range('function localSaveSecurity281(){','\nconst rarities=')+range('function roomLevel(id)','\nif(!state.rooms')+range('const ROOM_COSTS=','\nconst materialKeys=')+'\n'+game.match(/^const materialLabels=.*$/m)[0]+'\n'+range('const bedroomBackgroundByLevel','\nfunction hideoutChoice')+range('const BUNKER_ROOMS=','\nconst BACKUP_KEY')+range('function bunker(){','\n\n// Skrzynka lokalna')+'\n globalThis.api={bunker,bunkerUpcomingSet282,bunkerUpcomingSelect282,bunkerUpcomingLevel282,devPanel,roomLevel,roomBonusText,bunkerViewLevel28,bunkerPreviewAll28,bunkerPreviewStep28,bunkerPreviewReset28,bunkerPreviewActive28,roomUpgrade,open:()=>{bunkerTestOwner30=state;bunkerPreviewOpen28=true},exit:bunkerTestExit30,floor:n=>{activeBunkerFloor=n},select:id=>{activeBunkerRoom=id}};',ctx);
const a=ctx.api;
const ids=Object.keys(state.rooms);
let html=a.bunker();assert(html.includes('Poziom 5/5'));assert(!html.includes('Symulacja:'));assert(!html.includes('data-bunker-preview-all='));
a.floor(2);html=a.bunker();assert(html.includes('b30-locked-room'));assert(!html.includes('data-bunker-upcoming-level='));assert(!html.includes('data-bunker-preview-all='));assert(!a.bunkerUpcomingSet282('power',5));assert(!html.includes('power-level5.webp'));assert(html.includes('power-level1.webp'));assert(html.includes('Aktywne premie Schronu 17'));a.floor(1);a.bunkerPreviewAll28(1);assert.equal(a.bunkerViewLevel28('bedroom'),5);
a.open();assert(a.bunker().includes('data-bunker-preview-all="1"'));assert(a.bunker().includes('data-bunker-preview-all="5"'));
for(let level=1;level<=5;level++){
 a.bunkerPreviewAll28(level);
 for(const id of ids){assert.equal(a.bunkerViewLevel28(id),level);assert.equal(a.roomLevel(id),state.rooms[id]);a.select(id);html=a.bunker();assert(html.includes(id+'-level'+level+'.webp'));assert(html.includes('Symulacja: '+level+'/5 · Rzeczywisty: '+state.rooms[id]+'/5'));assert(!html.includes('data-room-upgrade='));assert(html.includes('Premia w symulacji'))}
 assert.deepEqual(ctx.state,state);
}
a.bunkerPreviewAll28(1);a.bunkerPreviewStep28('bedroom',-1);assert.equal(a.bunkerViewLevel28('bedroom'),1);a.bunkerPreviewStep28('bedroom',1);assert.equal(a.bunkerViewLevel28('bedroom'),2);assert.equal(a.bunkerViewLevel28('storage'),1);
a.bunkerPreviewStep28('invalid',1);a.bunkerPreviewAll28(0);assert.equal(a.bunkerViewLevel28('bedroom'),2);a.roomUpgrade('storage');assert.equal(saved,0);assert.equal(rendered,0);assert.deepEqual(ctx.state,state);
a.floor(2);html=a.bunker();assert(html.includes('Centrum łączności'));assert(!html.includes('data-bunker-preview-all='));
assert(html.includes('6/6 gotowych podglądów'));assert.equal((html.match(/DOSTĘPNE WKRÓTCE/g)||[]).length,0);
assert(!html.includes('data-bunker-preview-reset'));assert(!html.includes('data-room-upgrade='));
assert.equal(a.bunkerUpcomingLevel282('communications'),1);
for(let n=1;n<=5;n++){
 assert(a.bunkerUpcomingSet282('communications',n));html=a.bunker();assert.equal((html.match(new RegExp('communications-level'+n+'\\.webp','g'))||[]).length,2);
 assert(html.includes('Podgląd: '+n+'/5 · Bez zmian zapisu'));assert(html.includes('data-bunker-upcoming-level="communications:'+n+'" aria-pressed="true"'));
 assert(fs.existsSync('test-build281/assets/bunker/rooms/communications-level'+n+'.webp'));assert.deepEqual(ctx.state,state);assert.equal(saved,0);
}
assert.equal(a.bunkerUpcomingSet282('communications',6),false);
assert(a.bunkerUpcomingSelect282('armory'));assert.equal(a.bunkerUpcomingLevel282('armory'),1);
for(let n=1;n<=5;n++){
 assert(a.bunkerUpcomingSet282('armory',n));html=a.bunker();
 assert.equal((html.match(new RegExp('armory-level'+n+'\\.webp','g'))||[]).length,2);
 assert(html.includes('data-bunker-upcoming-level="armory:'+n+'" aria-pressed="true"'));
 assert(html.includes('Podgląd: '+n+'/5 · Bez zmian zapisu'));
 assert(fs.existsSync('test-build281/assets/bunker/rooms/armory-level'+n+'.webp'));
 assert.equal(a.bunkerUpcomingLevel282('communications'),5);
 assert.deepEqual(ctx.state,state);assert.equal(saved,0);
}
assert.equal(a.bunkerUpcomingSet282('armory',0),false);
assert.equal(a.bunkerUpcomingSet282('armory',6),false);
assert(a.bunkerUpcomingSelect282('anomalyLab'));assert.equal(a.bunkerUpcomingLevel282('anomalyLab'),1);
for(let n=1;n<=5;n++){
 assert(a.bunkerUpcomingSet282('anomalyLab',n));html=a.bunker();
 assert.equal((html.match(new RegExp('anomalyLab-level'+n+'\\.webp','g'))||[]).length,2);
 assert(html.includes('data-bunker-upcoming-level="anomalyLab:'+n+'" aria-pressed="true"'));
 assert(html.includes('Podgląd: '+n+'/5 · Bez zmian zapisu'));
 assert(fs.existsSync('test-build281/assets/bunker/rooms/anomalyLab-level'+n+'.webp'));
 assert.equal(a.bunkerUpcomingLevel282('communications'),5);
 assert.equal(a.bunkerUpcomingLevel282('armory'),5);
 assert.deepEqual(ctx.state,state);assert.equal(saved,0);
}
assert.equal(a.bunkerUpcomingSet282('anomalyLab',0),false);
assert.equal(a.bunkerUpcomingSet282('anomalyLab',6),false);
assert(a.bunkerUpcomingSelect282('hydroponics'));assert.equal(a.bunkerUpcomingLevel282('hydroponics'),1);
for(let n=1;n<=5;n++){
 assert(a.bunkerUpcomingSet282('hydroponics',n));html=a.bunker();
 assert.equal((html.match(new RegExp('hydroponics-level'+n+'\\.webp','g'))||[]).length,2);
 assert(html.includes('data-bunker-upcoming-level="hydroponics:'+n+'" aria-pressed="true"'));
 assert(html.includes('Podgląd: '+n+'/5 · Bez zmian zapisu'));
 assert(fs.existsSync('test-build281/assets/bunker/rooms/hydroponics-level'+n+'.webp'));
 for(const id of ['communications','armory','anomalyLab'])assert.equal(a.bunkerUpcomingLevel282(id),5);
 assert.deepEqual(ctx.state,state);assert.equal(saved,0);
}
assert.equal(a.bunkerUpcomingSet282('hydroponics',0),false);
assert.equal(a.bunkerUpcomingSet282('hydroponics',6),false);
assert(a.bunkerUpcomingSelect282('command'));assert.equal(a.bunkerUpcomingLevel282('command'),1);
for(let n=1;n<=5;n++){
 assert(a.bunkerUpcomingSet282('command',n));html=a.bunker();
 assert.equal((html.match(new RegExp('command-level'+n+'\\.webp','g'))||[]).length,2);
 assert(html.includes('data-bunker-upcoming-level="command:'+n+'" aria-pressed="true"'));
 assert(html.includes('Podgląd: '+n+'/5 · Bez zmian zapisu'));
 assert(fs.existsSync('test-build281/assets/bunker/rooms/command-level'+n+'.webp'));
 for(const id of ['communications','armory','anomalyLab','hydroponics'])assert.equal(a.bunkerUpcomingLevel282(id),5);
 assert.deepEqual(ctx.state,state);assert.equal(saved,0);
}
assert.equal(a.bunkerUpcomingSet282('command',0),false);
assert.equal(a.bunkerUpcomingSet282('command',6),false);
a.roomUpgrade('command');assert.deepEqual(ctx.state,state);assert.equal(saved,0);
assert(a.bunkerUpcomingSelect282('power'));assert.equal(a.bunkerUpcomingLevel282('power'),1);
for(let n=1;n<=5;n++){
 assert(a.bunkerUpcomingSet282('power',n));html=a.bunker();
 assert.equal((html.match(new RegExp('power-level'+n+'\\.webp','g'))||[]).length,2);
 assert(html.includes('data-bunker-upcoming-level="power:'+n+'" aria-pressed="true"'));
 assert(html.includes('Podgląd: '+n+'/5 · Bez zmian zapisu'));
 assert(fs.existsSync('test-build281/assets/bunker/rooms/power-level'+n+'.webp'));
 for(const id of ['communications','armory','anomalyLab','hydroponics','command'])assert.equal(a.bunkerUpcomingLevel282(id),5);
 assert.deepEqual(ctx.state,state);assert.equal(saved,0);
}
assert.equal(a.bunkerUpcomingSet282('power',0),false);
assert.equal(a.bunkerUpcomingSet282('power',6),false);
assert.equal(a.bunkerUpcomingSelect282('invalid'),false);
assert.equal(a.bunkerUpcomingSet282('invalid',2),false);
a.roomUpgrade('power');assert.deepEqual(ctx.state,state);assert.equal(saved,0);
a.roomUpgrade('hydroponics');assert.deepEqual(ctx.state,state);assert.equal(saved,0);
a.roomUpgrade('anomalyLab');assert.deepEqual(ctx.state,state);assert.equal(saved,0);
a.roomUpgrade('armory');assert.deepEqual(ctx.state,state);assert.equal(saved,0);
assert(a.bunkerUpcomingSelect282('communications'));assert.equal(a.bunkerUpcomingLevel282('communications'),5);
assert(a.bunkerUpcomingSelect282('armory'));assert.equal(a.bunkerUpcomingLevel282('armory'),5);
assert.equal(a.bunkerViewLevel28('bedroom'),2);

a.floor(1);a.bunkerPreviewReset28();a.select('storage');html=a.bunker();assert(!html.includes('data-room-upgrade="storage"'));assert(!html.includes('Symulacja:'));
a.bunkerPreviewAll28(1);ctx.state=structuredClone(state);assert.equal(a.bunkerUpcomingLevel282('communications'),1);assert.equal(a.bunkerUpcomingLevel282('armory'),1);assert.equal(a.bunkerUpcomingLevel282('anomalyLab'),1);assert.equal(a.bunkerUpcomingLevel282('hydroponics'),1);assert.equal(a.bunkerUpcomingLevel282('command'),1);assert.equal(a.bunkerUpcomingLevel282('power'),1);assert(!a.bunkerPreviewActive28());html=a.bunker();assert(!html.includes('Symulacja:'));assert(html.includes('storage-level4.webp'));assert.deepEqual(ctx.state,state);
assert.equal(saved,0);assert.equal(rendered,0);
a.open();html=a.bunker();
assert(html.indexOf('b281-hero')<html.indexOf('bunker-floor-tabs'));
assert(html.includes('Poziom I <small>'));assert(html.includes('Poziom II <small>'));
assert(html.indexOf('id="b28-room-detail"')<html.indexOf('class="b28-lab"'));
assert(!html.includes('Zapis i bezpieczeństwo'));
a.exit();a.floor(2);assert(!a.bunker().includes('data-bunker-upcoming-level='));assert(!a.bunker().includes('power-level5.webp'));a.floor(1);assert(!a.bunker().includes('data-bunker-preview-all='));
const profile=a.devPanel();
assert(profile.includes('Aktywny profil: <strong>Test &lt;postaci&gt;</strong>'));
for(const action of ['export','import','restore-backup','reset']){
 assert(profile.includes('data-action="'+action+'"'));assert(!html.includes('data-action="'+action+'"'));
 assert(game.includes("b.dataset.action==='"+action+"'"));
}
ctx.state.created=false;assert(!a.devPanel().includes('Zapis i bezpieczeństwo'));ctx.state.created=true;
assert(fs.existsSync('test-build281/assets/bunker/header-v281.webp'));
assert(fs.readFileSync('test-build281/css/bunker-v28.css','utf8').includes('header-v281.webp'));
assert(game.includes("bunkerPreviewStep28(id,Number(delta));render()"));
assert(game.includes("bunkerPreviewAll28(Number(b.dataset.bunkerPreviewAll));render()"));
assert(fs.readFileSync('test-build281/index.html','utf8').includes('bunker-v28.css?v=281-v30'));
console.log('V28.7: 30 planned room previews, 0 locked placeholders, independent preview levels, no real room/save mutations; V28.1: header, preview before lab, profile save actions; V28: 30 image paths; independent levels 1–5; actual bonuses, costs and unlocks unchanged; no save; stale purchase rejected; reset, floor and profile isolation: OK');
if(process.env.B28_FIXTURE){
 a.floor(1);a.open();a.bunkerPreviewAll28(3);a.select('bedroom');
 fs.writeFileSync(process.env.B28_FIXTURE,'<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="css/style.css"><link rel="stylesheet" href="css/panel-texture-preview.css"><link rel="stylesheet" href="css/bunker-v28.css"><style>body{margin:0;padding:16px;background:#101517;color:#e0d9c8}main{max-width:1260px;margin:auto}</style><main class="ashen-premium-shell">'+a.bunker()+'</main>');
}

// V50.1: real panel and simulated room progression are visibly distinct.
a.exit();a.floor(1);a.select('sanctuary');assert(a.bunker().includes('Zapisywanie towarzysza w zestawach · od poziomu 3/5'));
a.select('garage');assert(a.bunker().includes('Zapisywanie pojazdu w zestawach · od poziomu 3/5'));
a.open();a.bunkerPreviewAll28(5);assert(a.bunker().includes('W podglądzie: Zapisywanie pojazdu w zestawach · odblokowane'));assert.equal(a.roomLevel('garage'),1);a.exit();
ctx.state.rooms.garage=3;assert(a.bunker().includes('Zapisywanie pojazdu w zestawach · odblokowane'));
console.log('PASS V50.1: room upgrade status, simulated versus real unlock.');
