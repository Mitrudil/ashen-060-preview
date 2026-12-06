const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),js=fs.readFileSync(path.join(root,'js/game.js'),'utf8'),css=fs.readFileSync(path.join(root,'css/style.css'),'utf8');
assert.match(js,/function ashenV81LuckCard\(\)/);assert.match(js,/luckBreakdown\(\)\.used/);
assert.match(js,/\$\{ashenV81LuckCard\(\)\}/);assert.doesNotMatch(js,/\$\{ashenV80CharacterLuck\(\)\}\$\{combatPanel\(\)\}/);
assert.match(js,/data-attr-help=\\"luck\\"|data-attr-help="luck"/);assert.match(js,/key==='luck'\?'Szczęście'/);
assert.match(css,/\.ashen-v81-luck-card\{/);assert.ok(fs.existsSync(path.join(root,'assets/ui-281/icons/luck.webp')));
assert.equal([...js.matchAll(/Object\.entries\(attrNames\)\.map/g)].length>=1,true);
assert.ok(!/luck:'Szczęście'/.test(js.slice(0,250)));console.log('PASS V81: karta, pomoc, ikona, bez 7 atrybutu');
