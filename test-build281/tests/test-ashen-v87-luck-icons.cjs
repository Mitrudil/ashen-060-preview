const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..');
const s=fs.readFileSync(path.join(root,'js/game.js'),'utf8');
const ids=['armor_discovery','accessory_conquest','weapon_seeker','armor_gatherer','accessory_lucky'];
const table=s.match(/const ASHEN_V87_ART=Object.freeze\(\{([\s\S]*?)\}\);/);
assert(table,'missing artwork map');
assert(s.includes('ASHEN_V87_ART[id]||ASHEN_V58_ART[id]'),'new map must have precedence');
assert(s.includes("ASHEN_V87_ART[id]?'v87'"),'folder routing missing');
for(const id of ids){
assert(table[1].includes(id+":'"+id+"'"),'missing '+id);
for(const size of ['small','large']){
const p=path.join(root,'assets/modifiers/v87',id+'-'+size+'.webp');
assert(fs.existsSync(p),'missing '+p);
assert(fs.statSync(p).size>1000,'bad asset '+p);
}
}
assert(ids.length===5);console.log('PASS V87: 5 illustrated luck modifier emblems, two resolutions, mapped without fallback');
