const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../test-build281/js/game.js'),'utf8');
const sandbox={console,Date:class extends Date{static now(){return time}},window:{Ashen060Quality:{gearQuality:q=>({rarity:q,qualitySchema:'ashen-v06',quality:['zwykly','rzadki','epicki'][q]}),legacyIndex06:[0,1,1,2,3]},Ashen060BaseCatalog:{entries:()=>items.map(x=>({matchStatus:'exact',legacyId:x.id,requiredLevel:x.level}))}},document:{querySelectorAll:()=>[],addEventListener:()=>{}},setInterval:()=>{},save:()=>saveOk,render:()=>{},devActiveId:()=>profile,zone255EquipmentLocked:()=>locked,message:'',openItemDetail:null,materialKeys:['scrap','czesci','tworzywo','elektronika','tkanina','skora','food','water','medical'],newPrefixDefs:[],newSuffixDefs:[],modernGear185:o=>o,Math};
let time=1798640000000,profile='p',saveOk=true,locked=false;
const items=Array.from({length:100},(_,i)=>({id:'i'+i,slot:['hand1','extra','outer'][i%3],level:i%15+1}));
sandbox.items=items;sandbox.COMMON_EXPEDITION_DROPS=items;sandbox.item=id=>items.find(x=>x.id===id);sandbox.itemArtUrl=()=>true;
for(const on of ['weapon','accessory','clothing']){sandbox.newPrefixDefs.push({id:'p'+on,on});sandbox.newSuffixDefs.push({id:'s'+on,on})}
sandbox.state={name:'Test',credits:1e6,scrap:1e6,materials:{},inventory:[],schematics:103};
vm.createContext(sandbox);vm.runInContext(src.slice(src.indexOf('const ASHEN_MERCHANTS='),src.indexOf('function merchantEquipped17')),sandbox);
const {ashenMerchantState:state,ashenMerchantOffer:offer,ashenMerchantBuy:buy,ashenMerchantUpgrade:upgrade,merchantOfferStamp32:stamp,merchantOfferForAction32:valid,ashenMerchantPreviewInstance:preview,merchantPrice32:price}=sandbox;
for(const id of ['scrapper','armorer','broker'])for(let l=1;l<=5;l++){
 let epics=0;
 for(let j=0;j<180;j++){
  time+=3*86400000;state()[id].level=l;const m=offer(id);
  assert.equal(m.offers.length,id==='scrapper'?[4,5,6,7,9][l-1]:id==='armorer'?3+l:2+Math.ceil(l/2));
  assert.equal(new Set(m.offers.map(x=>x.id)).size,m.offers.length);
  for(const o of m.offers){
   if(id==='scrapper'){assert.equal(o.type,'material');assert.ok(o.quantity>=4+3*l&&o.quantity<=10+3*l);}
   else{assert.equal(o.type,'equipment');assert.ok(o.rarity<=(id==='armorer'?(l<3?0:1):l===5?2:1));assert.ok(!(o.prefix&&o.suffix));assert.ok(o.socketCapacity<=(id==='armorer'?0:1));if(id==='armorer')assert.ok(!o.prefix);if(o.rarity===2)epics++;}
  }
 }
 if(id==='broker'&&l===5)assert.ok(epics>0&&epics<50);
}
const st=sandbox.state;state().scrapper.level=1;time+=3*86400000;let m=offer('scrapper'),o=m.offers[0],token=stamp('scrapper',m,o),credits=st.credits;
buy('scrapper',o.key,token);assert.equal(st.credits,credits-o.price);assert.equal(o.sold,true);
credits=st.credits;buy('scrapper',o.key,token);assert.equal(st.credits,credits);
const old=JSON.stringify(m.offers);upgrade('scrapper');assert.equal(m.level,2);assert.equal(JSON.stringify(m.offers),old);assert.equal(m.deliveryLevel,1);
time+=86400000;assert.equal(valid('scrapper',o.key,token),null);m=offer('scrapper');assert.equal(m.offers.length,5);
state().broker.level=5;time+=3*86400000;m=offer('broker');o=m.offers[0];token=stamp('broker',m,o);const pv=preview('broker',o.key);
credits=st.credits;locked=true;buy('broker',o.key,token);assert.equal(st.credits,credits);locked=false;
saveOk=false;buy('broker',o.key,token);assert.equal(st.credits,credits);assert.equal(st.inventory.length,0);assert.equal(o.sold,false);
saveOk=true;profile='p2';buy('broker',o.key,token);assert.equal(st.credits,credits);profile='p';
buy('broker',o.key,token);assert.equal(st.inventory.length,1);assert.equal(st.inventory[0].socketCapacity,pv.socketCapacity);assert.equal(st.inventory[0].rarity,pv.rarity);assert.equal(st.inventory[0].prefix,pv.prefix);assert.equal(st.inventory[0].suffix,pv.suffix);
const q=state().broker;q.offerVersion=31;q.offers.push({key:'scheme',type:'scheme',quantity:3,price:3500,sold:false});const schemeCount=st.schematics;offer('broker');assert.ok(!q.offers.some(x=>x.type==='scheme'));assert.equal(st.schematics,schemeCount);
assert.equal(price('broker',items[9],1,'suffix',1),price('broker',items[9],1,'suffix',1));
state().armorer.level=1;time+=3*86400000;m=offer('armorer');credits=st.credits;saveOk=false;upgrade('armorer');assert.equal(m.level,1);assert.equal(st.credits,credits);
assert.ok(src.includes('data-merchant-stamp=')&&src.includes('data-merchant-refresh'));
console.log('V32: 2700 rotacji, limity jakości/gniazd, zakup, blokada, przeterminowanie, zachowanie dostawy, rollback i migracja schematów OK');

// V32.1 — real UI rendering with synthetic data; no reroll or extra mutation.
Object.assign(sandbox,{
 escape:v=>String(v).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),
 fmt17:n=>String(n),def:inst=>sandbox.item(inst.id),categoryOf:()=> 'weapon',
 findModifier:(defs,id)=>defs.find(d=>d.id===id),
 prefixDefs:[{id:'pweapon',name:'Precyzyjny'}],suffixDefs:[{id:'sweapon',name:'Strażnika'}],
 ashenV52Glyph:(mod,kind,size='small')=>'<img data-test-size="'+size+'" data-test-glyph="'+kind+'" alt="">',
 artifactSocketVisuals:inst=>inst.socketCapacity?'<span class="ashen-socket-symbol empty">◇</span>':'',
 itemIcon:()=>'<div class="iconbox"></div>',rarity:inst=>({color:'#aaa',name:['Zwykły','Rzadki','Epicki'][inst.rarity]}),
 ashenV74RichItemName:inst=>'<span>'+inst.id+'</span>',section:(_,body)=>body,
 merchantArtFiles:{scrapper:Array(5).fill('scrapper.webp'),armorer:Array(5).fill('armorer.webp'),broker:Array(5).fill('broker.webp')},
 materialLabels:Object.fromEntries(sandbox.materialKeys.map(id=>[id,id]))
});
Object.assign(sandbox,{modifierText:mod=>mod.id==='pweapon'?'Premia +2':'Premia +3'});
for(const v of [52,53,54,55,56,57,58])sandbox['ASHEN_V'+v+'_ART']={};
vm.runInContext(src.slice(src.indexOf('function modifierGlyph('),src.indexOf('function itemAffixBadges(')),sandbox);
vm.runInContext(src.slice(src.indexOf('function shopClock17('),src.indexOf('function storage()')),sandbox);
saveOk=true; state().broker.level=5; time+=3*86400000;
m=offer('broker');
const gear=(key,prefix,suffix,socketCapacity,sold=false)=>({key,type:'equipment',id:'i0',rarity:1,quality:'rzadki',qualitySchema:'ashen-v06',prefix,suffix,socketCapacity,price:200,sold});
m.offers=[gear('p','pweapon',null,1),gear('s',null,'sweapon',0),gear('n',null,null,0,true)];
vm.runInContext("ashenMerchantSelected='broker'",sandbox);
let before=JSON.stringify(st),html=sandbox.ashenMerchantView();
assert.equal(JSON.stringify(st),before);
assert.match(html,/2 \/ 3 dostępnych/);
assert.match(html,/3 z 5 przewidzianych/);
assert.match(html,/58%/);assert.match(html,/2%/);assert.match(html,/20%/);
assert.match(html,/każdego przedmiotu osobno/);assert.match(html,/Odśwież widok/);
assert.match(html,/data-test-glyph="prefix"/);assert.match(html,/data-test-glyph="suffix"/);
assert.equal((html.match(/ashen-socket-symbol empty/g)||[]).length,1);
assert.match(html,/Kupione/);
assert.doesNotMatch(html,/Bez gniazd|SEKTOR 17 · HANDEL|Maksymalny poziom placówki/);
assert.doesNotMatch(html,/Broń jednoręczna|Obrażenia|Pancerz/);
assert.equal(sandbox.merchantTraits321(preview('broker','n')),'');
m.offers.push(gear('n2',null,null,0),gear('n3',null,null,0));
html=sandbox.ashenMerchantView();assert.doesNotMatch(html,/przewidzianych pozycji/);
state().scrapper.level=5;time+=3*86400000;m=offer('scrapper');vm.runInContext("ashenMerchantSelected='scrapper'",sandbox);
html=sandbox.ashenMerchantView();assert.match(html,/9 \/ 9 dostępnych/);assert.match(html,/Masz /);assert.match(html,/kr\.\/szt\./);
assert.doesNotMatch(html,/m321-traits/);
state().armorer.level=2;time+=3*86400000;m=offer('armorer');vm.runInContext("ashenMerchantSelected='armorer'",sandbox);
html=sandbox.ashenMerchantView();assert.match(html,/Następny poziom · 3\/5/);assert.match(html,/15%/);
console.log('V32.1: ikony tylko istniejących cech, brak powielonych statystyk, liczniki i krótka dostawa, następny poziom, zakupione i bez mutacji: OK');

// V32.2 — wspólny dymek, bez duplikatów jakości i pustej belki cech.
state().broker.level=5;time+=3*86400000;m=offer('broker');
m.offers=[gear('p','pweapon',null,1),gear('s',null,'sweapon',0),gear('n',null,null,0)];
vm.runInContext("ashenMerchantSelected='broker'",sandbox);
before=JSON.stringify(st);html=sandbox.ashenMerchantView();
assert.equal(JSON.stringify(st),before);
assert.equal((html.match(/class="ashen-mod-tooltip"/g)||[]).length,2);
assert.match(html,/Prefiks: Precyzyjny/);assert.match(html,/Sufiks: Strażnika/);
assert.match(html,/Premia \+2/);assert.match(html,/Premia \+3/);
assert.match(html,/data-test-size="large"/);assert.match(html,/tabindex="0" role="img"/);
assert.doesNotMatch(html,/ashen-merchant-offer-rarity/);
assert.equal((html.match(/class="m321-traits"/g)||[]).length,2);
assert.equal(sandbox.merchantTraits321(preview('broker','n')),'');
console.log('V32.2: wspólne dymki z grafiką i premią, bez powtórzonej jakości ani pustego rzędu cech: OK');

// V32.3: rzeczywiste definicje, formuły i dymki — nie zastępujemy premii tekstem testowym.
const run=(a,b)=>vm.runInContext(src.slice(src.indexOf(a),src.indexOf(b)),sandbox);
sandbox.attrNames={per:'Percepcja',dex:'Zręczność',end:'Wytrzymałość',str:'Siła'};
sandbox.rarity=inst=>({schema:inst.qualitySchema,index:inst.rarity});
sandbox.clothingSlots=new Set(['head','shirt','outer','hands','pants','boots']);
sandbox.instance=uid=>st.inventory.find(x=>x.uid===uid);
run('const newPrefixDefs=','// ASHEN 0.4.8.2:');
sandbox.prefixDefs=vm.runInContext('prefixDefs',sandbox);sandbox.suffixDefs=vm.runInContext('suffixDefs',sandbox);
run('function bonusText(','function slotName(');
run('const SET_V05_DESIGN =','function designedSetPreviewParts(');
run('const SET_ENGINE_VERSION=','function setTierDisplayHtml(');
run('const EVOLUTION_V05_FAMILIES=','const EVOLUTION_V05_KEY=');
run('function setPrefixId(','function setStatusText(');
vm.runInContext(src.slice(src.indexOf('const ACCESSORY_SETS='),src.indexOf('// Planer uruchamiamy dopiero')),sandbox);
run('const ACCESSORY_SLOTS=','function accessorySetPanel(');
run('function setTooltipHtml(','function itemAffixBadges(');
run('function activeSetTooltipRows(','// Build 233: read-only icons');
const clothes={id:'i2',prefix:'armor_discovery',rarity:0,qualitySchema:'ashen-v06'};
const accessory={id:'i1',prefix:'accessory_conquest',rarity:0,qualitySchema:'ashen-v06'};
const seeker={id:'i0',suffix:'weapon_seeker',rarity:1,qualitySchema:'ashen-v06'};
st.equip={};
before=JSON.stringify(st);
let tip=sandbox.merchantTraits321(clothes);
assert.match(tip,/Premia po skompletowaniu zestawu/);
assert.match(tip,/Zestaw Odkrywczy · 0\/6 · aktualnie założone/);
assert.match(tip,/3 zwykłe części.*Szczęście \+2/);
assert.match(tip,/brakuje 3 części/);
assert.doesNotMatch(tip,/Modyfikator wyposażenia/);
tip=sandbox.merchantTraits321(accessory);
assert.match(tip,/Zestaw Zdobywczy · 0\/3/);
assert.match(tip,/Szczęście \+6/);
for(let tier=0;tier<5;tier++){
 tip=sandbox.merchantTraits321({...seeker,rarity:tier});
 assert.ok(tip.includes('Szczęście +'+[1,3,5,8,12][tier]));
 assert.doesNotMatch(tip,/zależnie od jakości|1–12/);
}
assert.equal(JSON.stringify(st),before);
const owned=[0,1,2].map(n=>({...clothes,uid:'real-'+n,rarity:1}));
st.inventory.push(...owned);
st.equip={head:owned[0].uid,shirt:owned[1].uid,outer:owned[2].uid};
before=JSON.stringify(st);
tip=sandbox.merchantTraits321(clothes);
assert.match(tip,/Zestaw Odkrywczy · 3\/6 · aktualnie założone/);
assert.match(tip,/Synergia aktywna · Szczęście \+4/);
assert.equal(JSON.stringify(st),before);
console.log('V32.3: rzeczywisty Odkrywczy/Zdobywczy, aktywny zestaw, pięć jakości Poszukiwacza, brak mutacji: OK');
