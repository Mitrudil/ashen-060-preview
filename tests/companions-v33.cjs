const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../test-build281/js/game.js'),'utf8');
const sandbox={state:{level:19,credits:700,scrap:1000,materials:{czesci:100},cores:2,ownedCompanions:['cat','fox','dog','raven','boar','rat'],companion:'fox',companionLevels:{cat:2,fox:0,dog:2,raven:2,boar:2,rat:-1},companionExperience:{fox:{level:5,xp:23},dog:{level:10,xp:0}}},roomLevel:()=>5,escape:s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),section:(_,body)=>body,clamp:(v,a,b)=>Math.max(a,Math.min(v,b)),getStock:k=>sandbox.state.materials[k]||0,zone255EquipmentLocked:()=>sandbox.locked,locked:false,document:{addEventListener:()=>{},querySelector:()=>null},save:()=>{sandbox.saves++},render:()=>{},saves:0,confirm:()=>true,message:''};
vm.createContext(sandbox);
const run=(a,b)=>vm.runInContext(src.slice(src.indexOf(a),src.indexOf(b)),sandbox);
run('const COMPANIONS=','function vehicleArt(');
run('function companionId(){','function vehicleDef()');
run('let companionGalleryOpen=null;','function vehicleTestSelect(');
run('// V33 — widok Towarzyszy','function transport()');
run('function chooseCompanion(id){','function acquireVehicle(');
const st=sandbox.state,show=()=>sandbox.companion();
const before=JSON.stringify(st),html=show();
assert.equal(JSON.stringify(st),before);assert.equal(sandbox.saves,0);
assert.match(html,/sanctuary-level5\.webp/);assert.match(html,/\+10%/);
assert.match(html,/6 \/ 12 gatunków/);assert.equal((html.match(/data-c33-status=/g)||[]).length,12);
assert.equal((html.match(/class="c33-frame c33-soon"/g)||[]).length,3);
assert.match(html,/Lis pustkowi/);assert.match(html,/\+2 Szczęścia/);assert.match(html,/\+4 Szczęścia/);
assert.match(html,/PD 23 \/ 230/);assert.match(html,/450 \/ 700/);assert.doesNotMatch(html,/6000/);
assert.match(html,/companion-fox-1\.webp/);assert.doesNotMatch(html,/companion-fox-2\.webp|companion-fox-3\.webp/);
assert.match(html,/companion-wolf-1\.webp/);assert.doesNotMatch(html,/companion-wolf-2\.webp/);
for(const [filter,n] of [['owned',6],['available',1],['locked',5],['all',12]]){
 sandbox.companionSetFilter33(filter);assert.equal(sandbox.companionFilterCount33(filter),n);
 const body=show();assert.equal((body.match(/data-c33-status="[^"]+" hidden/g)||[]).length,12-n);
 assert.equal(JSON.stringify(st),before);
}
vm.runInContext("companionGalleryOpen='fox'",sandbox);
let modal=sandbox.companionGalleryPanel();assert.match(modal,/Instynkt poszukiwacza/);assert.match(modal,/Następny trening · 2\/3/);
vm.runInContext("companionGalleryOpen='wolf'",sandbox);
modal=sandbox.companionGalleryPanel();assert.match(modal,/Od poziomu 20/);assert.match(modal,/companion-wolf-1.webp/);
assert.doesNotMatch(modal,/companion-wolf-[23]\.webp/);
vm.runInContext("companionGalleryOpen=null",sandbox);
sandbox.locked=true;assert.match(show(),/data-companion-upgrade disabled/);assert.match(show(),/data-companion="rat" disabled/);sandbox.locked=false;
st.credits=0;assert.match(show(),/data-companion-upgrade disabled/);st.credits=700;
sandbox.upgradeCompanion();assert.equal(st.companionLevels.fox,1);assert.equal(st.credits,250);assert.equal(st.scrap,880);assert.equal(st.materials.czesci,80);
assert.match(show(),/companion-fox-2\.webp/);assert.match(show(),/Trening 2\/3/);assert.match(show(),/\+4 Szczęścia/);
assert.match(show(),/data-companion-upgrade disabled/);assert.equal(sandbox.saves,1);
sandbox.chooseCompanion('rat');assert.equal(st.companion,'rat');assert.match(show(),/Premia po pierwszym treningu/);
assert.equal(sandbox.companionEffect33('crusher',90),'45% szans na Miażdżący Cios');
assert.equal(sandbox.companionEffect33('dog',130),'100% szans na dodatkowy przedmiot');
assert.equal(sandbox.companionEffect33('phantom',3.9),'−3 pancerza i uniku wroga');
assert.match(sandbox.companionEffect33('owl',6),/planowane/);
assert.equal(sandbox.companionXpNeed(100),4030);
assert.match(src,/companionSetFilter33\(cf33.dataset.companionFilter33\)/);
assert.match(src,/if\(zone255EquipmentLocked\(\).*\[data-companion\]/);
console.log('V33: 12 gatunków, 3 zapowiedzi, 4 filtry, stan/PD, rzeczywiste etapy, premia i koszty, modal, blokady, trening i aktywacja, brak mutacji w widoku: OK');
// V33.1: w całej zakładce wspólna grafika V121, także po wyłączeniu akcji.
// Klikalne zdjęcia/nazwy nadal bez stylu przycisku akcji.
const c33css=fs.readFileSync(path.join(__dirname,'../test-build281/css/companions-v33.css'),'utf8');
const c33index=fs.readFileSync(path.join(__dirname,'../test-build281/index.html'),'utf8');
const c33selector='.ashen-premium-shell .c33 button:not([data-companion-preview])';
assert.ok(c33css.includes(c33selector+'{'));
assert.match(c33css,/border-image-slice:60 105 60 105 fill!important/);
assert.match(c33css,/background:transparent!important;background-image:none!important/);
for (const [pseudo,asset] of [['','normal'],[':is([aria-pressed=true],.primary):not(:disabled)','selected'],[':hover:not(:disabled)','hover'],[':active:not(:disabled)','pressed'],[':disabled','disabled']]){
 const rule=c33css.split(c33selector+pseudo+'{')[1]?.split('}')[0]||'';
 assert.ok(rule.includes('buttons-v121/'+asset+'.webp'),asset+' button skin');
}
assert.ok(c33index.includes('companions-v33.css?v=281-v33-2"'));

// V33.2: dokładny osiągalny próg treningu oraz czytelny stan kolekcji.
assert.match(html,/Posiadane: 6 \/ 12 gatunków/);
assert.doesNotMatch(html,/data-c33-counter|12 \/ 12/);
assert.equal((html.match(/PD 23 \/ 230/g)||[]).length,1);
assert.doesNotMatch(html,/PD 0 \/ 70/);
assert.equal((html.match(/class="c33-active-mark"/g)||[]).length,1);
assert.match(html,/Zwykłe wyprawy · zwiększa Szczęście/);
assert.match(html,/Po treningu I: 16,7% szans na dodatkowe materiały/);
assert.doesNotMatch(html,/Dostępne wkrótce/);
assert.match(html,/3 gatunki · w przygotowaniu/);
assert.ok(c33index.includes('game.js?v=281-v33-2"'));
st.companion='fox';st.companionLevels.fox=1;st.companionExperience.fox={level:5,xp:23};st.level=19;
const foxBefore=JSON.stringify(st),fox=show();
assert.match(fox,/\+4 Szczęścia/);assert.match(fox,/\+7 Szczęścia/);
assert.match(fox,/✕<\/span> Poziom postaci<\/span><b>19 \/ 24/);
assert.match(fox,/✕<\/span> Poziom towarzysza<\/span><b>5 \/ 6/);
assert.match(fox,/data-companion-upgrade disabled/);assert.equal(JSON.stringify(st),foxBefore);
st.level=24;st.companionExperience.fox.level=6;
let trained=show();
assert.match(trained,/✓<\/span> Poziom postaci<\/span><b>24 \/ 24/);
assert.match(trained,/✓<\/span> Poziom towarzysza<\/span><b>6 \/ 6/);
assert.match(trained,/\+7 Szczęścia/);
st.companionLevels.fox=2;assert.match(show(),/Trening ukończony · 3\/3/);
assert.doesNotMatch(show(),/data-companion-upgrade/);
// W pełni rozwinięte dane testowe pozostają niezmienione; poziom ponad progiem też działa.
st.companionLevels.fox=1;st.companionExperience.fox.level=20;
assert.equal(sandbox.companionEffect33('fox',sandbox.companionProjectedPower33('fox',2)), '+8 Szczęścia');
assert.equal(sandbox.companionEffect33('hawk',sandbox.companionProjectedPower33('hawk',0)), '+2,2 pkt celności');
assert.match(sandbox.companionTrainingDetails('hawk',true),/— \/ 2/);
// Filtry aktualizują DOM bez brakującego licznika i bez danych zapisu.
const cards=[{dataset:{c33Status:'owned'}},{dataset:{c33Status:'available'}},{dataset:{c33Status:'locked'}}],empty={},upcoming={},filterButtons=[{dataset:{companionFilter33:'owned'},setAttribute(k,v){this[k]=v}}];
sandbox.document.querySelector=()=>({querySelectorAll:s=>s==='[data-c33-status]'?cards:filterButtons,querySelector:s=>s==='[data-c33-empty]'?empty:s==='[data-c33-upcoming]'?upcoming:null});
const filterBefore=JSON.stringify(st);sandbox.companionSetFilter33('owned');
assert.deepEqual(cards.map(c=>c.hidden),[false,true,true]);assert.equal(filterButtons[0]['aria-pressed'],'true');assert.equal(upcoming.hidden,true);assert.equal(empty.hidden,true);
assert.equal(JSON.stringify(st),filterBefore);
console.log('V33.2: jeden licznik, skrócone PD, oznaczenie, zakres zdolności, podgląd progu i status filtrów: OK');

if(process.argv.includes('--fixture')){
 sandbox.document.querySelector=()=>null;sandbox.companionSetFilter33('all');st.level=19;st.companion='fox';st.companionLevels.fox=1;st.credits=61928;st.scrap=60246;st.materials.czesci=19314;st.ownedCompanions.push('hawk');st.ownedCompanions=Array.from(new Set(st.ownedCompanions));
 st.companionExperience.fox={level:5,xp:23};st.companionLevels.hawk=-1;
 const doc='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="css/style.css"><link rel="stylesheet" href="css/panel-texture-preview.css"><link rel="stylesheet" href="css/companions-v33.css"><div class="ashen-premium-shell"><main class="main" style="max-width:1260px;margin:12px auto">'+show()+'</main></div>';
 fs.writeFileSync(path.join(__dirname,'../test-build281/fixture-companions-v33.html'),doc);
}
