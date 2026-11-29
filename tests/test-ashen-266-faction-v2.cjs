const fs=require('fs');const assert=require('assert');
const clan=fs.readFileSync('js/clans.js','utf8');const visual=fs.readFileSync('js/ashen-faction-visual.js','utf8');const build=fs.readFileSync('js/ashen-build.js','utf8');
assert(build.includes('build:266'));assert(clan.includes('const widths=[[8,13.4,17.5,22,25.5,27.5],[8,14.4,19,23.5,27,29]]'));
assert(clan.includes('data-faction-preview-step='));assert(clan.includes('data-faction-preview-reset='));
assert(clan.includes('factionPreview?visual.clean(factionPreviewLevels):real'));
assert(visual.includes("n===0?'svg':'webp'"));
for(const key of ['command','warehouse','radio','kitchen','clinic','workshop']){const files=[];
 for(let n=1;n<=5;n++){const f=`assets/faction/base/${key}-${n}.webp`;assert(fs.statSync(f).size>5000,f);files.push(fs.readFileSync(f).toString('base64'))}
 assert(new Set(files).size===5,`Same art across level ${key}`)}
assert(fs.statSync('assets/faction/base/compound-level5-reference.png').size>100000);
console.log('PASS 266: 6 buildings × 5 distinct art levels and interactive local-only preview');
