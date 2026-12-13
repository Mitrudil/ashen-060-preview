/* ASHEN interactive onboarding V2: structural guard.
   Run: node test-build281/tests/test-onboarding.cjs */
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const game=fs.readFileSync(path.join(root,'js/game.js'),'utf8');
const css=fs.readFileSync(path.join(root,'css/tutorial.css'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
function must(v,reason){if(!v)throw Error('ASHEN onboarding: '+reason)}
must(html.includes('tutorial.css?v=281-tour-v2'),'Brak aktualnego stylu samouczka');
must(html.includes('game.js?v=281-tour-v2'),'Brak nowego cache busta');
must(game.includes("state.tutorial={step:'character'}"),'Tworzenie postaci musi uruchamiać tutorial');
must(game.includes('function showTutorialOverlay()'),'Brak automatycznej nakładki');
must(game.includes('requestAnimationFrame(showTutorialOverlay);'),'Nakładka musi uruchamiać się przy renderze');
must(game.includes('ashen-tour-shade')&&game.includes('ashen-tour-ring'),'Brak przyciemnienia i podświetlenia');
must(game.includes('ashen-tour-dialog'),'Brak wskazówek kontekstowych');
must(game.includes('target.scrollIntoView'),'Wskazówki mają przewijać do elementu');
must(game.includes("state.tutorial.step='waiting'"),'Wyprawa musi przesuwać tutorial');
must(game.includes("state.tutorial.step='loot'"),'Powrót musi przesuwać tutorial');
must(game.includes("if(action==='skip'||action==='done')"),'Brak pomijania');
must(game.includes("if(!current||typeof current!=='object'||!state.storyIntroSeen)return null"),'Nie zmuszaj dawnych kont do tutorialu');
must(game.includes("if(state.tutorial?.step==='mission'&&l.id!=='ruins')return;"),'Pierwsza wyprawa kieruje do Ruin');
must(!game.includes('ashen-tutorial-banner ashen-frame-panel'),'Stary pasek nie został usunięty');
must(css.includes('.ashen-tour-shade')&&css.includes('.ashen-tour-ring'),'Brak stylów prowadzenia');
must(game.includes('ASHEN_COMIC_MIN_READ_MS=7500'),'Zabezpieczenie prologu zniknęło');
new Function(game);
console.log('OK: automatyczne prowadzenie po ekranie, wyprawa i możliwość pominięcia.');
