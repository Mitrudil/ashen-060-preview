const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-build281/js/online.js','utf8');const handlers={};
const ctx={window:{addEventListener(){},ASHEN_CLOUD:{getClient:()=>({}),getSession:()=>({user:{id:'u'}}),getBoundSlot:()=> 'main',currentSlot:()=> 'main'},ASHEN_FORCE_RENDER(){}},document:{addEventListener(n,f){(handlers[n]??=[]).push(f)},getElementById(){},querySelector(){return null}},localStorage:{getItem:()=>JSON.stringify({name:'Mitrudil',level:19})},sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},console,setTimeout,clearTimeout};vm.createContext(ctx);
vm.runInContext(src.replace('window.ASHEN_ONLINE={','window.test={renderReport,pvpHistory,pvpHtml,seedOpponents:(ps,allies)=>{pvpLocalResults=ps;pvpTotal=ps.length;factionMateIds=new Set(allies);},seed:(rs)=>{reports=rs;loaded=true;},filter:(c,s,r,n,p)=>{histCharacter=c;histSide=s;histResult=r;histName=n;histPage=p;histOpen=true}};window.ASHEN_ONLINE={'),ctx);
const attack={attacker:{name:'Mitrudil',level:14,attacks:[{weapon:{min:51,max:76}}]},defender:{name:'Kowal',level:5,user_id:'k',attacks:Array.from({length:3},()=>({weapon:{min:13,max:20}}))},winner:0,maxHp:[374,190],hp:[307,0],rounds:[{number:1,damage:[20,51],hp:[354,139],events:[]},{number:2,damage:[47,139],hp:[307,0],events:[]}],totals:[{damage:190,attempts:5,hits:5,critical:0},{damage:67,attempts:12,hits:10,critical:0}]};
const defense={...attack,attacker:attack.defender,defender:attack.attacker,winner:1,maxHp:[190,297],hp:[0,257],rounds:[{number:1,damage:[190,40],hp:[0,257],events:[]}],totals:[{damage:40,attempts:9,hits:5,critical:0},{damage:190,attempts:4,hits:4,critical:1}],testZMode:{attacker:true}};
const t=ctx.window.test;let a=t.renderReport(attack),d=t.renderReport(defense,'defense');assert(a.includes('307 / 374'));assert(d.includes('257 / 297'));assert(d.includes('Walka testowa Z'));assert(!a.includes('Walka testowa Z'));assert(a.includes('51–76')&&a.includes('39–60'));assert(d.indexOf('Mitrudil')<d.indexOf('Kowal'));assert(a.includes('Bilans obrażeń'));assert(a.includes('Profil przeciwnika'));assert(!t.renderReport(attack,'attack',true).includes('data-online-profile'));assert(t.renderReport({attacker:{name:'A'},defender:{name:'B'}}).includes('—'));
const records=Array.from({length:26},(_,i)=>({id:i+1,side:i===25?'attack':i%2?'defense':'attack',report:i===25?{...attack,attacker:{name:'Wędrowiec'}}:i%2?defense:attack,created_at:'2026-11-17T19:00:00Z'}));t.seed(records);let h=t.pvpHistory();assert(h.includes('13 z 25 raportów zakresu · 26 na koncie'));assert((h.match(/data-online-report=/g)||[]).length===10);assert(!h.includes('class="pvp25-test"'));const toggleTests=async value=>{const b={dataset:{pvpHistTests:value},hasAttribute:n=>n==='data-pvp-hist-tests'};await handlers.click[1]({target:{matches:()=>false,closest:()=>b}})};toggleTests('show');t.filter('all','defense','Zwycięstwo','Kowal',1);h=t.pvpHistory();assert(h.includes('Strona 2 z 2'));assert((h.match(/data-online-report=/g)||[]).length===2);t.filter('name:Wędrowiec','all','all','',0);assert((t.pvpHistory().match(/data-online-report=/g)||[]).length===1);t.filter('all','all','Porażka','',0);assert(t.pvpHistory().includes('Brak raportów dla wybranych kryteriów'));console.log('PASS: attack/defense perspective, report metrics, missing data, public profile safety, 26 reports, filters, pages, character scope.');

// V25.1: preserve actions and style all PvP controls.
t.seedOpponents([{user_id:'k',name:'Kowal',level:5,origin:'tech'},{user_id:'n',name:'Neutralny',level:8}],['k']);
const game=t.pvpHtml(), allyRow=game.match(/<article class="ashen-pvp141-row">.*?<\/article>/s)[0];
assert(allyRow.includes('pvp25-ally'));assert(allyRow.indexOf('pvp25-ally')<allyRow.indexOf('ashen-pvp141-row-actions'));assert(!allyRow.includes('data-online-attack'));assert(allyRow.includes('data-online-profile="k"'));assert(game.includes('data-online-attack="n"'));
ctx.window.ASHEN_CLOUD.getBoundSlot=()=> 'other';assert(t.pvpHtml().includes('class="ashen-pvp139-btn" data-cloud-open'));assert(t.pvpHtml().match(/data-online-attack="n"[^>]*disabled/));
assert(t.pvpHistory().includes('class="ashen-pvp139-btn">Szukaj'));
const css=fs.readFileSync('test-build281/css/pvp-v25.css','utf8');assert(css.includes('object-fit:contain;object-position:right center'));assert(css.includes('readout-metal-v128.webp'));
console.log('PASS: V25.1 ally status placement, attack restrictions, button classes, artwork fit and shared readout frame.');

// V25.2: preserve proportions and keep the two silhouettes inside the visible desktop crop.
assert(css.includes("transform:scale(1.35);transform-origin:right center"));
assert(css.includes("transform:scale(1.15);mask-image"));
const cropHeight=500/1.35;assert((500-cropHeight)/2<105 && (500+cropHeight)/2>418);
assert(fs.readFileSync("test-build281/index.html","utf8").includes("pvp-v25.css?v=281-v25-3"));
console.log("PASS: V25.2 artwork zoom, centered crop geometry and CSS cache key.");

// V25.3 — scope counts, test toggle, outcomes, status and level differences.
const plainDefense={...defense,testZMode:null},loss={...attack,winner:1},draw={...attack,winner:null},unknown={...attack,winner:undefined};
const mixed=[attack,plainDefense,loss,draw,unknown,defense,{...attack,attacker:{name:'Wędrowiec'}}].map((r,i)=>({id:100+i,side:i===1||i===5?'defense':'attack',report:r,created_at:'2026-11-17T19:00:00Z'}));
t.seed(mixed);t.filter('current','all','all','',0);toggleTests('hide');h=t.pvpHistory();
const statValues=html=>[...html.matchAll(/<div><small>(Ataki|Obrony|Zwycięstwa|Skuteczność)<\/small><strong [^>]*>([^<]*)<\/strong><\/div>/g)].map(m=>m[2]);
assert.deepStrictEqual(statValues(h),['4','1','2','50%']);assert(h.includes('5 z 6 raportów zakresu · 7 na koncie'));assert(h.includes('Nieznany wynik: <b>1</b>'));assert(h.includes('Pokaż walki testowe (1)'));assert(!h.includes('class="pvp25-test"'));assert(!h.includes('Mitrudil · 17.'));
toggleTests('show');h=t.pvpHistory();assert(h.includes('6 z 6 raportów zakresu'));assert(h.includes('class="pvp25-test"'));assert.deepStrictEqual(statValues(h),['4','1','2','50%']);
t.filter('current','defense','Zwycięstwo','Kowal',0);h=t.pvpHistory();assert(h.includes('2 z 6 raportów zakresu'));assert.deepStrictEqual(statValues(h),['4','1','2','50%']);
t.filter('all','all','all','',0);h=t.pvpHistory();assert(h.includes('7 z 7 raportów zakresu'));assert(h.includes('Wędrowiec · '));assert.deepStrictEqual(statValues(h),['5','1','3','60%']);
t.filter('name:Wędrowiec','all','all','',0);h=t.pvpHistory();assert.deepStrictEqual(statValues(h),['1','0','1','100%']);assert(!h.includes('Wędrowiec · '));
t.seed([{...mixed[4]}]);t.filter('current','all','all','',0);assert.deepStrictEqual(statValues(t.pvpHistory()),['1','0','0','—']);
t.seed([]);assert.deepStrictEqual(statValues(t.pvpHistory()),['0','0','0','—']);
assert(game.includes('PvP aktywne'));assert(allyRow.includes('Poziom 5 · 14 poziomów niżej'));assert(t.pvpHtml().includes('Tryb podglądu'));assert(t.pvpHtml().includes('Atak niedostępny · przypisz postać online'));
ctx.window.ASHEN_CLOUD.getSession=()=>null;assert(t.pvpHtml().includes('Tryb lokalny'));assert(!t.pvpHtml().includes('data-online-attack='));ctx.window.ASHEN_CLOUD.getSession=()=>({user:{id:'u'}});
t.seedOpponents([{user_id:'same',name:'Równy',level:19},{user_id:'one',name:'Wyżej',level:20},{user_id:'few',name:'Niżej',level:17},{user_id:'unknown',name:'Brak danych'}],[]);let levels=t.pvpHtml();assert(levels.includes('ten sam poziom')&&levels.includes('1 poziom wyżej')&&levels.includes('2 poziomy niżej')&&levels.includes('Poziom nieznany'));
assert(css.includes('repeat(4,minmax(0,1fr))'));assert(css.includes('repeat(2,minmax(0,1fr))'));
assert(fs.readFileSync('test-build281/index.html','utf8').includes('online.js?v=281-v41-1'));
console.log('PASS: V25.3 default hidden tests, toggle click, scoped balance, unknown outcomes, list filters, account states, level differences and cache keys.');
ctx.window.ASHEN_CLOUD.getBoundSlot=()=> 'main';
t.seedOpponents([{user_id:'n',name:'Neutralny',level:8}],[]);
ctx.localStorage.getItem=()=>JSON.stringify({name:'Mitrudil',level:19,mission:{id:'ruins'}});
assert(t.pvpHtml().match(/data-online-attack="n"[^>]*disabled/));
assert(t.pvpHtml().includes('Wyprawa w toku'));
