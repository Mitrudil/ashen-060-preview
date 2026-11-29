const fs=require('fs');const assert=require('assert');
const css=fs.readFileSync('css/style.css','utf8');const js=fs.readFileSync('js/clans.js','utf8');
assert(js.includes('const positions=[[20.5,45],[50,45],[79.5,45],[20.5,72],[50,72],[79.5,72]]'));
assert(js.includes('const widths=[[8,12.1,15,17.1,18.7,20.5],[8,12.8,15.9,18.6,20.9,22.5]]'));
assert(js.includes('data-faction-preview-step='));assert(js.includes('data-faction-preview-reset'));
assert(css.includes('bottom:calc(100% - var(--faction-floor))'));assert(js.includes('visual.src(b.id,level)}?v=265')); 
assert(css.includes('left:var(--faction-x)'));
assert(css.includes('inset:0;pointer-events:none'));
assert(!css.includes('grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr))'));
for(const key of ['command','warehouse','radio','kitchen','clinic','workshop']){for(let lev=1;lev<=5;lev++){const path=`assets/faction/base/${key}-${lev}.webp`;assert(fs.statSync(path).size>5000,path)}}
console.log('PASS 265 — building positions and progression');
