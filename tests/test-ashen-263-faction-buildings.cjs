const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');
const base=path.join(__dirname,'..');const w={};vm.runInNewContext(fs.readFileSync(path.join(base,'js/ashen-faction-visual.js'),'utf8'),{window:w});
const v=w.ASHEN_FACTION_VISUAL;assert.equal(v.ids.length,6);
for(const id of v.ids){let hashes=new Set();for(let lvl=0;lvl<=5;lvl++){
 const name=v.src(id,lvl);assert.match(name,lvl===0?/\.svg$/:/\.webp$/);
 const file=path.join(base,name.replace(/^\.\//,''));assert.ok(fs.existsSync(file),file);
 const buff=fs.readFileSync(file);assert.ok(buff.length>(lvl===0?200:25000),file+' incomplete');
 if(lvl)assert.equal(buff.toString('ascii',0,4),'RIFF');hashes.add(require('node:crypto').createHash('sha256').update(buff).digest('hex'));}
 assert.equal(hashes.size,6,id+' missing distinct graphic stages');}
const clans=fs.readFileSync(path.join(base,'js/clans.js'),'utf8');assert.ok(clans.includes('visual.src(b.id,view[b.id])'));
assert.ok(clans.includes('visual.src(selected.id,shown)'));
for(const action of ['data-faction-preview-toggle','data-faction-preview-step','data-faction-preview-all','data-faction-preview-reset'])assert.ok(clans.includes(action));
console.log('PASS 263: illustrated distinct faction buildings 1–5, zero level, controls & real data kept');
