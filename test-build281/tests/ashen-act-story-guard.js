/* ASHEN story consistency gate. Run: node tests/ashen-act-story-guard.js
   Read-only validation against the canonical Starcia text and expedition catalogs. */
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const starcia=fs.readFileSync(path.join(root,'js/game.js'),'utf8');
const catalog=JSON.parse(fs.readFileSync(path.join(root,'data/act2-bosses.json'),'utf8'));
const ui=fs.readFileSync(path.join(root,'js/expeditions.js'),'utf8');
const chapter2=starcia.split('// ROZDZIAŁ II — ZIEMIE BEZPRAWIA')[1]?.split('// ROZDZIAŁ III — SKAŻONA STREFA')[0];
const chapter3=starcia.split('// ROZDZIAŁ III — SKAŻONA STREFA')[1]?.split('// ROZDZIAŁ IV')[0];
function must(condition,reason){if(!condition)throw Error('NARUSZENIE FABUŁY ASHEN: '+reason)}
must(chapter2&&chapter3,'Brak kanonicznych rozdziałów II/III w Starciach');
must(chapter2.includes('Egzekutor')&&chapter2.includes('Czarnej Linii')&&chapter2.includes('rafinerii'),'Zmieniły się fundamenty Rozdziału II — sprawdź zależności fabularne');
must(chapter3.includes('Matka Skażenia')&&chapter3.includes('zarodnik'),'Zmienił się Rozdział III — sprawdź akt skażenia');
must(catalog.act===2&&catalog.bosses.length===6,'Akt II musi mieć 6 bossów');
const banned=/zarodnik|skażen|anomali|rezonator|kwarantann|mutan|protokół nul|stref[ay]/i;
for(let i=0;i<6;i++){
 const boss=catalog.bosses[i];
 must(boss.id===i+7,'Numeracja bossów Aktu II 7–12');
 must(Array.isArray(boss.enemies)&&boss.enemies.length>=1&&boss.enemies.length<=5,'Pusty skład '+boss.id);
 const story=[boss.name,boss.location,boss.kind,boss.summary,...boss.enemies.flatMap(e=>[e.name,e.role])].join(' ');
 must(!banned.test(story),'Akt II zawiera motyw z Rozdziału III: '+boss.name);
}
must(catalog.title==='Żelazne Prawo'&&ui.includes('AKT II · ŻELAZNE PRAWO')&&ui.includes('Ziemie Bezprawia'),'Niespójność nazwy i motywu Aktu II');
console.log('OK: 6 bossów Aktu II zgodnych z Rozdziałem II Starć. Skażona Strefa pozostaje w III.');
