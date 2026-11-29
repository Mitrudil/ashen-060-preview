const fs=require('fs');const assert=require('assert');
const css=fs.readFileSync('css/style.css','utf8');const js=fs.readFileSync('js/clans.js','utf8');
assert(js.includes('const positions=[[20.5,46],[50,46],[79.5,46],[20.5,73.5],[50,73.5],[79.5,73.5]]'));
assert(js.includes('const widths=[[8,13.4,17.5,22,25.5,27.5],[8,14.4,19,23.5,27,29]]'));
assert(js.includes('data-faction-preview-step='));assert(js.includes('data-faction-preview-reset'));
assert(css.includes('bottom:calc(100% - var(--faction-floor))'));assert(js.includes('visual.src(b.id,level)}?v=266')); 
assert(css.includes('left:var(--faction-x)'));
assert(css.includes('inset:0;pointer-events:none'));
assert(!css.includes('grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr))'));
for(const key of ['command','warehouse','radio','kitchen','clinic','workshop']){for(let lev=1;lev<=5;lev++){const path=`assets/faction/base/${key}-${lev}.webp`;assert(fs.statSync(path).size>5000,path)}}
console.log('PASS 265 — building positions and progression');
