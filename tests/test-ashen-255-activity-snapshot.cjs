const assert=require('node:assert/strict'),fs=require('node:fs');
const base=__dirname+'/..',g=fs.readFileSync(base+'/js/game.js','utf8'),html=fs.readFileSync(base+'/index.html','utf8');
for(const fragment of ['function zone255EquipmentLocked(){return !!state.mission||zone254EquipLocked()||!!window.ASHEN_EXPEDITIONS?.equipmentLock?.().locked;}', 'function zone255MissionSnapshot(){return zone254Snapshot();}', 'equipmentSnapshot:zone255MissionSnapshot()', 'state.mission.equipmentSnapshot=zone255MissionSnapshot()', 'equipmentSnapshot:m.equipmentSnapshot||null','if(zone255EquipmentLocked()&&e.target?.closest?.', 'function equipmentPresetSave(i){\n zone254RequireUnlocked();'.replace('\n','\n'), 'function equipmentPresetClear(i){\n zone254RequireUnlocked();'.replace('\n','\n')]) assert(g.includes(fragment),'Missing: '+fragment);
assert(html.includes('Build 257'));
const guard=g.match(/function act\(e\)\{if\(zone255EquipmentLocked\(\)\&\&e.target\?\.closest\?\.\('([^']+)'\)\)/);
assert(guard,'global guard missing');for(const selector of ['[data-preset-save]','[data-preset-clear]','[data-lock]','[data-sell]','[data-salvage]'])assert(guard[1].includes(selector),'unguarded selector: '+selector);
assert(g.includes('message=\'Zestaw wyposażenia nie zgadza się z migawką wyprawy.'));
console.log('PASS 255: regular expedition snapshot, persistent report, mutation guards, migration');
