const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const game=fs.readFileSync('test-build281/js/game.js','utf8');
const range=(a,b)=>{const i=game.indexOf(a),j=game.indexOf(b,i);assert(i>=0&&j>i,a);return game.slice(i,j)};
const state={created:true,rooms:{storage:1},scrap:101,cores:111,schematics:112,materials:{czesci:102,tworzywo:103,elektronika:104,tkanina:105,skora:106,food:107,water:108,medical:109},inventory:[{uid:'p'}],artifactStock:[{uid:'a',socketItemUid:'p'},{uid:'b',socketItemUid:null},{uid:'c'}]};
let renders=0,scrolls=0,allowed=true;
const ctx={state,page:'storage',section:(t,b)=>b,escape:String,invGroup:'weapons',invFilter:'weapons-all',inventoryQuality:'rare',inventoryFamily:'other',inventorySearchQuery:'xyz',inventoryStatusFilter:'locked',inventoryPreSelectionView:{},inventoryPage:4,inventoryCriteria:'old',arenaReportOpen:null,ashenTourDeferred:null,message:'',tutorialPageAllowed:()=>allowed,tutorialActive:()=>false,setPage:p=>{ctx.page=p},render:()=>renders++,document:{querySelector:()=>({scrollIntoView:()=>scrolls++})}};
vm.createContext(ctx);
vm.runInContext(range('function roomLevel(id)','\nif(!state.rooms')+range('function getStock(key)','\nfunction ')+range('function storage(){','// Wersja 0.1.13'),ctx);
vm.runInContext(range('function resourceBar(){','// V88:'),ctx);
const hudState=JSON.stringify(state),hud=ctx.resourceBar();
for(const [short,full,value] of [['Części','Części mechaniczne',102],['Woda','Czysta woda',108],['Medyczne','Zaopatrzenie medyczne',109],['Rdzenie','Rdzenie technologiczne',111],['Schematy','Schematy przedwojenne',112]]){
 assert(hud.includes('title="'+full+': '+value+'"'));assert(hud.includes('class="lab">'+short+'</div>'));
}
assert.equal(JSON.stringify(state),hudState);
const ids=['cores','schematics','scrap','czesci','tworzywo','elektronika','tkanina','skora','food','water','medical'];
for(let level=1;level<=5;level++){
 state.rooms.storage=level;const before=JSON.stringify(state);const html=ctx.storage();
 assert(html.includes('storage-level'+level+'.webp'));assert.equal((html.match(/storage-level\d\.webp/g)||[]).length,1);
 assert(html.includes('Poziom '+level+'/5 · Odzysk materiałów <strong>+'+(level-1)*10+'%'));
 assert.deepEqual([...html.matchAll(/data-storage-resource="([^"]+)"/g)].map(m=>m[1]),ids);
 assert.equal((html.match(/class="s31-number"/g)||[]).length,11);
 assert.deepEqual([...html.matchAll(/class="s31-number">(\d+)/g)].map(m=>Number(m[1])),[111,112,101,102,103,104,105,106,107,108,109]);
 assert(html.includes('Posiadane <strong>3</strong>'));assert(html.includes('Osadzone <strong>1</strong>'));assert(html.includes('Wolne <strong>2</strong>'));
 assert(html.includes('data-page="workshop">Przejdź do Warsztatu'));
 assert(html.includes('Obecnie niewykorzystywane.'));assert(html.includes('także tych niezałożonych.'));assert(html.includes('Rezonans liczy tylko artefakty osadzone w aktualnie założonym wyposażeniu.'));
 assert.equal((html.match(/data-page="workshop"/g)||[]).length,1);
 assert(html.includes('data-storage-artifacts31'));assert(!html.includes('data-artifact-stock-open'));assert(!html.includes('Handel i odzysk'));
 assert.equal(JSON.stringify(state),before);
}
state.artifactStock=[];assert(ctx.storage().includes('Posiadane <strong>0</strong>'));
const before=JSON.stringify(state);
allowed=false;assert(!ctx.storage().includes('data-page="workshop"'));ctx.storageOpenArtifacts31();assert.equal(ctx.page,'storage');assert.equal(renders,0);
allowed=true;ctx.storageOpenArtifacts31();assert.equal(ctx.page,'inventory');assert.equal(ctx.invGroup,'artifacts');assert.equal(ctx.invFilter,'artifacts-all');assert.equal(ctx.inventoryQuality,'all');assert.equal(ctx.inventoryFamily,'all');assert.equal(ctx.inventoryStatusFilter,'all');assert.equal(ctx.inventorySearchQuery,'');assert.equal(ctx.inventoryPage,1);assert.equal(ctx.inventoryCriteria,'');assert.equal(ctx.inventoryPreSelectionView,null);assert.equal(renders,1);assert.equal(scrolls,1);
ctx.storageOpenArtifacts31();assert.equal(renders,1);assert.equal(JSON.stringify(state),before);
assert(game.includes("if(b.hasAttribute('data-storage-artifacts31')){storageOpenArtifacts31();return}"));
const css=fs.readFileSync('test-build281/css/storage-v31.css','utf8');
assert(css.includes('repeat(3,minmax(0,1fr))'));assert(css.includes('@container(max-width:850px)'));assert(css.includes('@container(max-width:540px)'));assert(css.includes('var(--storage-metal)'));
assert(fs.readFileSync('test-build281/index.html','utf8').includes('storage-v31.css?v=281-v31-1'));
console.log('PASS storage-v31: 5 actual levels, 11 resources, artifact counts and shortcut, no state writes, responsive rules.');

assert(css.includes('font-size:13px;line-height:1.45'));assert(css.includes('.s31-workshop-link'));
console.log('PASS V31.1: HUD full titles, descriptive artifact counts, crafting status, gated Workshop shortcut.');
