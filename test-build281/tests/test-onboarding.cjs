/* ASHEN onboarding smoke test. Run: node test-build281/tests/test-onboarding.cjs */
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const game=fs.readFileSync(path.join(root,'js/game.js'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
function must(v,what){if(!v)throw Error('ASHEN onboarding: '+what)}
must(html.includes('tutorial.css'),'Missing tutorial style');
must(game.includes("state.tutorial={step:'character'}"),'New character must start onboarding');
must(game.includes("state.tutorial.step='waiting'"),'First mission must advance onboarding');
must(game.includes("state.tutorial.step='loot'"),'Mission completion must advance onboarding');
must(game.includes("if(action==='skip'||action==='done')"),'Tester must be able to skip');
must(game.includes("if(!current||typeof current!=='object'||!state.storyIntroSeen)return null"),'Old profiles and prologue must not be forced through tutorial');
must(game.includes('Zakończ samouczek')&&game.includes('Wyrusz')===false,'Tutorial completion not found or unexpected wording');
must(game.includes('ASHEN_COMIC_MIN_READ_MS=7500'),'Comic reading guard missing');
must(!game.includes("classList.add('ashen-story-cinema-leaving');setTimeout"),'Auto-paced comic transition still in place');
must(game.includes('data-tutorial-action'),'No tutorial controls');
new Function(game);
console.log('OK: onboarding and manual comic navigation structural checks passed.');
