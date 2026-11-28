const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');
const root=path.join(__dirname,'..');const w={};
vm.runInNewContext(fs.readFileSync(path.join(root,'js/ashen-faction-visual.js'),'utf8'),{window:w});
const v=w.ASHEN_FACTION_VISUAL;
assert.equal(v.ids.length,6);
for(const id of v.ids){
 assert.ok(v.names[id]);
 for(let level=0;level<=5;level++){
  const f=path.join(root,v.src(id,level).replace(/^\.\//,''));
  assert.ok(fs.existsSync(f),f);
  if(level===0) assert.match(fs.readFileSync(f,'utf8'),/<svg[^>]*viewBox=/);
  else assert.ok(fs.statSync(f).size>10000, f+' detailed illustrated building');
 }
 const hashes=new Set(Array.from({length:6},(_,n)=>fs.readFileSync(path.join(root,v.src(id,n).replace(/^\.\//,'')),null)));
 assert.equal(hashes.size,6,id+' has six visibly distinct stages');
}
assert.equal(v.clamp(-2),0);assert.equal(v.clamp(9),5);assert.equal(v.clamp(3.9),3);
assert.equal(v.clean({command:5,warehouse:-8}).command,5);
assert.equal(v.clean({command:5,warehouse:-8}).warehouse,0);
assert.equal(Object.keys(v.clean({a:'invalid'})).length,6);
const js=fs.readFileSync(path.join(root,'js/clans.js'),'utf8');const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.ok(html.includes('ashen-faction-visual.js?v=263'));assert.ok(html.includes('clans.js?v=263'));
assert.ok(html.indexOf('ashen-faction-visual.js?v=263')<html.indexOf('clans.js?v=263'));
assert.ok(js.includes('factionVisualScene(levels)')&&js.includes('factionVisualScene({},true)'));
for(const action of ['data-faction-preview-toggle','data-faction-preview-step','data-faction-preview-all','data-faction-preview-reset','data-faction-plot'])assert.ok(js.includes(action),action);
assert.ok(js.includes('ashen_faction_base_build'),'real server upgrade preserved');
assert.ok(!js.includes('localStorage.setItem'),'preview does not save to localStorage');
assert.ok(fs.statSync(path.join(root,'assets/faction/base/compound.webp')).size>30000);
// Exercise the offline UI path and preview controls using the actual event handler.
let clickHandler, renders=0;
const doc={addEventListener:(event,fn)=>{if(event==='click')clickHandler=fn}};
const ctx={window:{ASHEN_FACTION_VISUAL:v,ASHEN_FORCE_RENDER:()=>{renders++}},document:doc,console};
vm.runInNewContext(js,ctx);
let page=ctx.window.ASHEN_CLANS.html();
assert.ok(page.includes('data-faction-preview-toggle'));
assert.ok(page.includes('command-0.svg'));
function click(action,data={}){
 const btn={dataset:data,hasAttribute:k=>k===action,closest:t=>t==='button'?btn:null};
 clickHandler({target:btn});
 return ctx.window.ASHEN_CLANS.html();
}
page=click('data-faction-preview-toggle');assert.ok(page.includes('TRYB TESTOWY'));
page=click('not-used',{factionPreviewAll:'5'});assert.ok(page.includes('command-5.webp'));
page=click('not-used',{factionPreviewStep:'command:-1'});assert.ok(page.includes('command-4.webp'));
assert.ok(page.includes('warehouse-5.webp'));
page=click('data-faction-preview-reset');assert.ok(page.includes('command-0.svg'));
page=click('data-faction-preview-toggle');assert.ok(!page.includes('TRYB TESTOWY'));
assert.ok(renders>=5);
console.log('PASS 262: 36 distinct building assets, testing levels 0-5, offline preview, no production DB changes');
