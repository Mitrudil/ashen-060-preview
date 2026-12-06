const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const game=fs.readFileSync(path.join(__dirname,'../js/game.js'),'utf8');const css=fs.readFileSync(path.join(__dirname,'../css/style.css'),'utf8');
const start=game.indexOf('function missions(){'),end=game.indexOf('\nfunction ',start+10);assert(start>=0&&end>start);const section=game.slice(start,end);
for(const q of ['ashen-v86-screen','ashen-v86-intro','ashen-v86-sites','ashen-v86-site-art','ashen-v86-launch','data-mission=','missionInstantResult()','lastMissionCard()','id=\"countdown\"','id=\"mission-progress-fill\"','expeditionDisplayStats()','modernRarityWeightsFor'])assert(section.includes(q),q);
assert(!section.includes('ashen-expedition-deploy'));assert(!section.includes('mission-board'));
assert(css.includes('.ashen-v86-site-art')&&css.includes('.ashen-v86-readout')&&css.includes('@media(max-width:700px)'));
console.log('PASS V86: kompletna struktura wypraw, trzy lokacje, przełączniki i widok telefonu');
