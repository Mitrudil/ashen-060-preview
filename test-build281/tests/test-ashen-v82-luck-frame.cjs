const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');const css=fs.readFileSync(path.join(root,'css/style.css'),'utf8'),js=fs.readFileSync(path.join(root,'js/game.js'),'utf8');
assert.match(css,/\.ashen-v81-luck-card\{[\s\S]*?url\('\.\.\/assets\/ui-281\/panel-metal\.webp'\)/);
assert.match(css,/\.ashen-v81-luck-value\{[^}]*justify-self:center/);
assert.match(css,/\.ashen-281-visual \.ashen-v81-luck-help\.ashen-281-help-trigger\{[^}]*top:9px!important;right:9px!important/);
assert.match(js,/data-attr-help="luck"/);
assert.match(js,/\$\{ashenV81LuckCard\(\)\}/);
console.log('PASS V82: wspolna rama metalowa, wycentrowana liczba, i w narozniku');
