/* ASHEN story milestones V1 — read-only structural test.
   Run from repository root: node test-build281/tests/test-story-milestones.cjs */
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const game=fs.readFileSync(path.join(root,'js/game.js'),'utf8');
const scenes=fs.readFileSync(path.join(root,'js/ashen-story-milestones.js'),'utf8');
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
function must(value,description){if(!value)throw Error('ASHEN story milestones: '+description)}
must(index.includes('ashen-story-milestones.js?v='),'Brak skryptu scen w index.html');
must(index.includes('story-milestones.css?v='),'Brak stylu scen w index.html');
must(index.indexOf('ashen-story-milestones.js?v=')<index.indexOf('js/game.js?v='),'Dane scen muszą być wczytane przed silnikiem');
must(game.includes('if(firstWin)storyUnlockFromArena(number)'),'Odkrycia tylko przy pierwszym zwycięstwie');
must(game.includes('if(arenaTestMode){')&&game.indexOf('if(arenaTestMode){')<game.indexOf('if(firstWin)storyUnlockFromArena(number)'),'Tryb testowy nie może odblokowywać scen');
must(game.includes('if(x.unlocked[id])return false'),'Nie wolno duplikować odkryć');
must(game.includes('current.read[id]=true'),'Odczyt sceny musi zostać zapamiętany');
must(game.includes('current.pending=current.pending.filter(v=>v!==id)'),'Scena musi opuścić kolejkę po odczytaniu');
must(game.includes('save();\n  render();'),'Odczyt sceny musi być zapisany');
must(game.includes('Archiwum odkryć')&&!game.includes('Zadania · Akt I'),'Kronika nie może zawierać starej listy questów');
must(scenes.includes("arena_1:")&&scenes.includes("arena_2:"),'Brakuje pierwszych dwóch scen Aktu I');
must(!scenes.includes('reward:')&&!scenes.includes('credits:'),'Sceny nie mogą zmieniać jeszcze nieuzgodnionego balansu nagród');
console.log('OK: pierwsze odblokowanie, kolejka, Kronika i brak zmian balansu.');
