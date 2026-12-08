/* ASHEN — test kompletności grafik ekspedycji Akt II. Uruchom: node tests/act2-boss-art.test.cjs */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const images = [
  'boss-07-komendant-polnocnej-bramy.webp',
  'boss-08-wilki-czarnej-linii.webp',
  'boss-09-zelazny-piec.webp',
  'boss-10-straznicy-zelaznego-konwoju.webp',
  'boss-11-sad-czerwonego-placu.webp',
  'boss-12-marszalek-bezprawia.webp'
];
const js = fs.readFileSync(path.join(root, 'js', 'expeditions.js'), 'utf8');
for (const name of images) {
  assert(js.includes(name), 'Brak mapowania w expeditions.js: ' + name);
  const image = path.join(root, 'assets', 'bosses', name);
  assert(fs.existsSync(image), 'Brak pliku: ' + image);
  const buf = fs.readFileSync(image);
  assert(buf.length > 20000, 'Plik jest podejrzanie maly: ' + name);
  assert.equal(buf.toString('ascii', 0, 4), 'RIFF', 'Zly format WebP: ' + name);
  assert.equal(buf.toString('ascii', 8, 12), 'WEBP', 'Zly format WebP: ' + name);
}
console.log('Akt II: 6 obrazow obecnych, poprawny format WebP i mapowanie.');
